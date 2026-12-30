"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/components/Form";
import { changePassword, hashPassword, makeResetLink, MIN_PASSWORD, requireUser } from "@/lib/auth";
import { cleanText, isEmail, readFields, slugify } from "@/lib/check";
import { contentTypes, photoCategories, settingFields, settingGroups, sitePages, type ContentType } from "@/lib/fields";
import { db } from "@/lib/hotel";
import { mailReady, sendMail } from "@/lib/mail";
import { statuses } from "@/lib/queries";
import { randomBytes } from "node:crypto";

const text = (form: FormData, name: string) => cleanText(form.get(name));
const id = (form: FormData, name = "id") => (/^\d{1,9}$/.test(text(form, name)) ? Number(text(form, name)) : 0);
const refresh = () => revalidatePath("/", "layout");
const saved = (done: string): FormState => ({ stamp: Date.now(), done });
const bad = (problem: string): FormState => ({ stamp: Date.now(), problem });
const typed = (form: FormData) => Object.fromEntries([...form].filter(([k, v]) => typeof v === "string" && !k.startsWith("$")) as [string, string][]);

/* ---------- queries ---------- */
export async function setQueryStatus(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser(), status = text(form, "status");
  if (!(status in statuses)) return bad("Choose a status.");
  await (await db()).transaction(async (tx) => {
    const { rows } = await tx.query("select status from enquiries where id = $1 for update", [id(form)]);
    if (!rows[0] || rows[0].status === status) return;
    await tx.query("update enquiries set status = $2, first_reply_at = case when $2 = 'new' then first_reply_at else coalesce(first_reply_at, now()) end where id = $1", [id(form), status]);
    await tx.query("insert into enquiry_notes (enquiry_id, author, body) values ($1, $2, $3)", [id(form), user.name, `Changed the status to ${statuses[status as keyof typeof statuses]}.`]);
  });
  refresh();
  return saved("Status saved.");
}
export async function addNote(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser(), body = text(form, "body");
  if (!body || body.length > 3000) return bad("Write a note, up to 3,000 characters.");
  await (await db()).query("insert into enquiry_notes (enquiry_id, author, body) select id, $2, $3 from enquiries where id = $1", [id(form), user.name, body]);
  refresh();
  return saved("Note added.");
}
export async function deleteQuery(form: FormData) {
  await requireUser("owner");
  await (await db()).query("delete from enquiries where id = $1", [id(form)]);
  refresh();
  redirect("/admin/queries");
}

/* ---------- rooms, packages, blogs, FAQs, reviews ---------- */
const typeOf = (form: FormData): ContentType => {
  const t = text(form, "type");
  if (!Object.hasOwn(contentTypes, t)) throw new Error("Unknown content type");
  return t as ContentType;
};
export async function saveContent(_: FormState, form: FormData): Promise<FormState> {
  await requireUser();
  const type = typeOf(form), t = contentTypes[type], d = await db(), itemId = id(form);
  const { errors, data } = readFields([...t.fields, ...t.side, ...t.seo], form);
  if (Object.keys(errors).length) return { stamp: Date.now(), errors, values: typed(form) };
  let moved: [string, string] | null = null;
  if (t.path) {
    const wanted = slugify(String(data.slug || data.name)) || t.place!;
    const { rows } = await d.query<{ id: number; slug: string }>(`select id, slug from ${type}`);
    const taken = new Set(rows.filter((r) => r.id !== itemId).map((r) => r.slug)), before = rows.find((r) => r.id === itemId)?.slug;
    // A typed address must be free. One made from the name gets a number added instead.
    if (data.slug && taken.has(wanted)) return { stamp: Date.now(), errors: { slug: "Another page already uses this address." }, values: typed(form) };
    data.slug = wanted;
    for (let n = 2; taken.has(String(data.slug)); n++) data.slug = `${wanted}-${n}`;
    data.is_sample = false;
    if (before && before !== data.slug) moved = [`${t.path}/${before}`, `${t.path}/${data.slug}`];
  }
  // Column names come from fields.ts, never from the form. Only the values come from the form.
  const columns = Object.keys(data), values = Object.values(data);
  let savedId = itemId;
  await d.transaction(async (tx) => {
    if (itemId) await tx.query(`update ${type} set ${columns.map((c, i) => `${c} = $${i + 2}`).join(", ")}, updated_at = now() where id = $1`, [itemId, ...values]);
    else savedId = (await tx.query(`insert into ${type} (${columns.join(", ")}) values (${columns.map((_, i) => `$${i + 1}`).join(", ")}) returning id`, values)).rows[0].id;
    if (moved) {
      // Old links and Google results keep working after an address changes.
      await tx.query("delete from redirects where old_path = $1", [moved[1]]);
      await tx.query("update redirects set new_path = $2 where new_path = $1", moved);
      await tx.query("insert into redirects (old_path, new_path) values ($1, $2) on conflict (old_path) do update set new_path = excluded.new_path", moved);
    }
  });
  refresh();
  if (!itemId) redirect(`/admin/content/${type}/${savedId}?created=1`);
  return saved("Saved. The website shows the change now.");
}
export async function toggleContent(form: FormData) {
  await requireUser();
  await (await db()).query(`update ${typeOf(form)} set is_visible = not is_visible, updated_at = now() where id = $1`, [id(form)]);
  refresh();
}
export async function deleteContent(form: FormData) {
  await requireUser();
  const type = typeOf(form), d = await db();
  await d.transaction(async (tx) => {
    await tx.query(`delete from ${type} where id = $1`, [id(form)]);
    if (contentTypes[type].place) await tx.query("delete from photos where place = $1", [`${contentTypes[type].place}:${id(form)}`]);
  });
  refresh();
  redirect(`/admin/content/${type}`);
}

/* ---------- photos ---------- */
const placeRule = /^(|(room|package|post):\d{1,9}|page:[a-z]{1,20}|brand:(favicon|logo|share))$/;
const isPicture = (b: Buffer) => (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? "image/jpeg" : b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" ? "image/png" : null);
export async function addPhoto(_: FormState, form: FormData): Promise<FormState> {
  await requireUser();
  const place = text(form, "place"), alt = text(form, "alt"), brand = place.startsWith("brand:");
  const file = form.get("photo"), small = form.get("small"), width = id(form, "width"), height = id(form, "height");
  if (!placeRule.test(place)) return bad("Unknown place for this photo.");
  if (brand) await requireUser("owner");
  if (!(file instanceof File) || !file.size || !width || !height) return bad("Choose a photo first.");
  if (!brand && (alt.length < 3 || alt.length > 200)) return bad("Fill in the image alt text: a few words that say what the photo shows.");
  if (file.size > 3_000_000 || (small instanceof File && small.size > 900_000)) return bad("This photo is too large. Try a smaller one.");
  const data = Buffer.from(await file.arrayBuffer()), little = small instanceof File && small.size ? Buffer.from(await small.arrayBuffer()) : null;
  // Look at the bytes themselves, not at the file's name.
  const mime = isPicture(data);
  if (!mime || (little && isPicture(little) !== mime)) return bad("This file is not a photo the site can show.");
  const category = photoCategories.includes(text(form, "category")) ? text(form, "category") : "", d = await db();
  await d.transaction(async (tx) => {
    if (brand) await tx.query("delete from photos where place = $1", [place]);
    await tx.query(`insert into photos (place, alt, caption, category, in_gallery, mime, data, small, width, height, position)
      select $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, coalesce(max(position), 0) + 1 from photos`,
      [place, alt, text(form, "caption").slice(0, 300), category, !brand && form.get("in_gallery") === "on", mime, data, little, width, height]);
  });
  refresh();
  return saved(brand ? "Saved. Browsers can take a few minutes to show the new picture." : "Photo added.");
}
export async function savePhoto(_: FormState, form: FormData): Promise<FormState> {
  await requireUser();
  const alt = text(form, "alt");
  if (alt.length < 3 || alt.length > 200) return bad("Fill in the image alt text.");
  await (await db()).query("update photos set alt = $2, caption = $3, category = $4, in_gallery = $5 where id = $1 and place not like 'brand:%'",
    [id(form), alt, text(form, "caption").slice(0, 300), photoCategories.includes(text(form, "category")) ? text(form, "category") : "", form.get("in_gallery") === "on"]);
  refresh();
  return saved("Saved.");
}
export async function photoFirst(form: FormData) {
  await requireUser();
  await (await db()).query("update photos set position = (select min(position) - 1 from photos) where id = $1", [id(form)]);
  refresh();
}
export async function deletePhoto(form: FormData) {
  const user = await requireUser();
  await (await db()).query(`delete from photos where id = $1 ${user.role === "owner" ? "" : "and place not like 'brand:%'"}`, [id(form)]);
  refresh();
}

/* ---------- site text, SEO, team ---------- */
export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireUser("owner");
  const group = settingGroups.find((g) => g.id === text(form, "group"));
  if (!group) return bad("Unknown section.");
  const { errors, data } = readFields(group.fields, form);
  if (data.alert_to && String(data.alert_to).split(",").some((a) => a.trim() && !isEmail(a.trim()))) errors.alert_to = "Enter email addresses with commas between them.";
  if (Object.keys(errors).length) return { stamp: Date.now(), errors, values: typed(form) };
  await (await db()).transaction(async (tx) => {
    for (const [key, v] of Object.entries(data)) if (settingFields.some((f) => f.name === key))
      await tx.query("insert into settings (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, v === true ? "yes" : v === false ? "" : String(v ?? "")]);
  });
  refresh();
  return saved("Saved. The website shows the change now.");
}
export async function sendTestMail(): Promise<void> {
  const user = await requireUser("owner");
  const ok = mailReady() && (await sendMail({ to: user.email, subject: "Test from the Hotel Danfe website", text: "Email alerts work." }).then(() => true, (e) => { console.error("Test email not sent:", e.message); return false; }));
  redirect(`/admin/site?tab=alerts&test=${ok ? "sent" : "failed"}`);
}
export async function savePageMeta(_: FormState, form: FormData): Promise<FormState> {
  await requireUser();
  const path = text(form, "path"), title = text(form, "meta_title"), description = text(form, "meta_description");
  if (!Object.hasOwn(sitePages, path)) return bad("Unknown page.");
  if (title.length > 120 || description.length > 320) return bad("Too long. Use at most 120 characters for the title and 320 for the description.");
  await (await db()).query("insert into page_meta (path, title, description) values ($1, $2, $3) on conflict (path) do update set title = excluded.title, description = excluded.description", [path, title, description]);
  refresh();
  return saved("Saved.");
}
export async function addUser(_: FormState, form: FormData): Promise<FormState & { link?: string }> {
  await requireUser("owner");
  const name = text(form, "name"), email = text(form, "email").toLowerCase(), role = text(form, "role") === "owner" ? "owner" : "staff";
  const errors: Record<string, string> = {};
  if (!name || name.length > 80) errors.name = "Enter a name.";
  if (!isEmail(email)) errors.email = "Enter an email address.";
  if (Object.keys(errors).length) return { stamp: Date.now(), errors, values: typed(form) };
  // Nobody knows this first password. The person sets their own with the link.
  const { rows } = await (await db()).query("insert into users (name, email, role, password) values ($1, $2, $3, $4) on conflict (email) do nothing returning id", [name, email, role, await hashPassword(randomBytes(32).toString("hex"))]);
  if (!rows[0]) return { stamp: Date.now(), errors: { email: "This email already has an account." }, values: typed(form) };
  refresh();
  return { ...saved(`${name} was added. Send them this link to choose a password. It works for 3 days.`), link: await makeResetLink(rows[0].id, 72) };
}
export async function userLink(_: FormState, form: FormData): Promise<FormState & { link?: string }> {
  await requireUser("owner");
  const { rows } = await (await db()).query("select id, name from users where id = $1", [id(form)]);
  return rows[0] ? { ...saved(`Send this link to ${rows[0].name}. It works for 3 days.`), link: await makeResetLink(rows[0].id, 72) } : bad("This account no longer exists.");
}
export async function removeUser(form: FormData) {
  const user = await requireUser("owner");
  if (id(form) !== user.id) await (await db()).query("delete from users where id = $1", [id(form)]);
  refresh();
}
export async function saveAccount(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser(), name = text(form, "name"), next = String(form.get("next") ?? "");
  if (!name || name.length > 80) return { stamp: Date.now(), errors: { name: "Enter your name." } };
  await (await db()).query("update users set name = $2 where id = $1", [user.id, name]);
  if (next) {
    if (next.length < MIN_PASSWORD || next.length > 200) return { stamp: Date.now(), errors: { next: `Use at least ${MIN_PASSWORD} characters.` } };
    if (!(await changePassword(user, String(form.get("current") ?? ""), next))) return { stamp: Date.now(), errors: { current: "This is not your current password." } };
  }
  refresh();
  return saved(next ? "Password changed. Other devices were signed out." : "Saved.");
}
export async function saveBoard(layout: string) {
  const user = await requireUser();
  if (typeof layout !== "string" || layout.length > 4000 || !/^[\w:;,-]*$/.test(layout)) return;
  await (await db()).query("update users set board = $2 where id = $1", [user.id, layout]);
}
