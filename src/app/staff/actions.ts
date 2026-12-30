"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/components/Form";
import { requireStaff, signIn, signOut, tooMany } from "@/lib/auth";
import { isEmail, setStatus, type Status } from "@/lib/booking";
import { db, detailFields } from "@/lib/hotel";

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim().replace(/\r\n/g, "\n");
const id = (form: FormData) => (/^\d{1,9}$/.test(text(form, "id")) ? Number(text(form, "id")) : 0);
const refresh = () => revalidatePath("/", "layout");
const saved = (done: string): FormState => ({ stamp: Date.now(), done });

export async function logIn(_: FormState, form: FormData): Promise<FormState> {
  if (await tooMany("login", 10, 15)) return { stamp: Date.now(), problem: "Too many tries. Please wait 15 minutes." };
  if (!(await signIn(String(form.get("password") ?? "")))) return { stamp: Date.now(), problem: "That password is not right." };
  redirect("/staff");
}
export async function logOut() {
  await signOut();
  redirect("/staff/login");
}

export async function updateBooking(_: FormState, form: FormData): Promise<FormState> {
  await requireStaff();
  const status = text(form, "status");
  if (status === "note") {
    await (await db()).query("update bookings set staff_note = $2 where id = $1", [id(form), text(form, "staff_note").slice(0, 2000)]);
    refresh();
    return saved("Note saved.");
  }
  if (!["new", "confirmed", "declined", "cancelled"].includes(status)) return { stamp: Date.now(), problem: "Unknown action." };
  const problem = await setStatus(await db(), id(form), status as Status);
  refresh();
  return problem ? { stamp: Date.now(), problem } : saved("Saved.");
}

export async function toggleMessage(form: FormData) {
  await requireStaff();
  await (await db()).query("update messages set is_done = not is_done where id = $1", [id(form)]);
  refresh();
}

export async function saveRoom(_: FormState, form: FormData): Promise<FormState> {
  await requireStaff();
  const values = Object.fromEntries([...form].filter(([k, v]) => typeof v === "string" && !k.startsWith("$")) as [string, string][]);
  const errors: Record<string, string> = {};
  const whole = (name: string, min: number, max: number) => {
    const n = Number(text(form, name));
    if (!text(form, name) || !Number.isInteger(n) || n < min || n > max) errors[name] = `Enter a whole number from ${min} to ${max}.`;
    return n;
  };
  const name = text(form, "name");
  if (!name || name.length > 80) errors.name = "Enter a name, up to 80 characters.";
  const guests = whole("max_guests", 1, 20), quantity = whole("quantity", 1, 500), position = whole("position", 0, 999);
  const price = text(form, "price").replace(/,/g, "");
  if (price && !/^\d{1,9}(\.\d{1,2})?$/.test(price)) errors.price = "Enter only the number, such as 2500, or leave this empty.";
  if (Object.keys(errors).length) return { stamp: Date.now(), errors, values };

  const d = await db();
  const fields = [name, text(form, "summary"), text(form, "description"), text(form, "beds"), text(form, "features"),
    guests, quantity, price || null, form.get("is_visible") === "on", position];
  if (id(form)) {
    await d.query(`update rooms set name=$1, summary=$2, description=$3, beds=$4, features=$5, max_guests=$6, quantity=$7,
      price=$8, is_visible=$9, position=$10, is_sample=false where id=$11`, [...fields, id(form)]);
  } else {
    const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "room";
    const taken = new Set((await d.query("select slug from rooms")).rows.map((r) => r.slug));
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
    await d.query(`insert into rooms (name, summary, description, beds, features, max_guests, quantity, price, is_visible, position, slug)
      values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`, [...fields, slug]);
  }
  refresh();
  redirect("/staff/rooms");
}

export async function saveDetails(_: FormState, form: FormData): Promise<FormState> {
  await requireStaff();
  const values = Object.fromEntries(Object.keys(detailFields).map((k) => [k, text(form, k).slice(0, 5000)]));
  const errors: Record<string, string> = {};
  if (values.email && !isEmail(values.email)) errors.email = "Enter an email address, such as name@example.com.";
  if (values.map_url && !/^https:\/\/\S+$/.test(values.map_url)) errors.map_url = "Paste a link that starts with https://";
  if (values.currency && !Intl.supportedValuesOf("currency").includes(values.currency)) errors.currency = "Choose a currency from the list.";
  try { if (values.timezone) new Intl.DateTimeFormat("en", { timeZone: values.timezone }); } catch { errors.timezone = "Choose a time zone from the list."; }
  if (Object.keys(errors).length) return { stamp: Date.now(), errors, values };
  await (await db()).transaction(async (tx) => {
    for (const [key, value] of Object.entries(values))
      await tx.query("insert into settings (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, value]);
  });
  refresh();
  return { ...saved("Saved. The website now shows these details."), values };
}

export async function addPhoto(_: FormState, form: FormData): Promise<FormState> {
  await requireStaff();
  const bad = (problem: string): FormState => ({ stamp: Date.now(), problem });
  const file = form.get("photo"), alt = text(form, "alt"), room = text(form, "room_id");
  if (!(file instanceof File) || !file.size) return bad("Choose a photo first.");
  if (!alt || alt.length > 200) return bad("Describe the photo in a few words, such as “Garden in the morning”.");
  if (file.size > 3_500_000) return bad("This photo is too large. Try a smaller one.");
  const data = Buffer.from(await file.arrayBuffer());
  // The browser sends every photo as JPEG. Look at the bytes themselves, not at the file's name.
  if (!(data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff)) return bad("This file is not a photo the site can show.");
  await (await db()).query("insert into photos (alt, mime, data, room_id, position) select $1, 'image/jpeg', $2, $3, coalesce(max(position), 0) + 1 from photos",
    [alt, data, /^\d{1,9}$/.test(room) ? Number(room) : null]);
  refresh();
  return saved("Photo added.");
}
export async function deletePhoto(form: FormData) {
  await requireStaff();
  await (await db()).query("delete from photos where id = $1", [id(form)]);
  refresh();
}
