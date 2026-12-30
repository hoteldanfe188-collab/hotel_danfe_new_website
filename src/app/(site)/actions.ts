"use server";
import { randomInt } from "node:crypto";
import { after } from "next/server";
import type { FormState } from "@/components/Form";
import { tooMany } from "@/lib/auth";
import { checkEnquiry, cleanText, isEmail } from "@/lib/check";
import { showDate } from "@/lib/dates";
import { db, getPackages, getRooms, getSettings, hotelToday } from "@/lib/hotel";
import { mailReady, sendMail } from "@/lib/mail";
import { siteUrl } from "@/lib/seo";

export type EnquiryState = FormState & { reference?: string };

export async function sendEnquiry(_: EnquiryState, form: FormData): Promise<EnquiryState> {
  const get = (k: string) => cleanText(form.get(k)).slice(0, 5000);
  const values = Object.fromEntries(["item", "checkIn", "checkOut", "guests", "name", "phone", "email", "message"].map((k) => [k, get(k)]));
  const base = { stamp: Date.now(), values };
  const kind = ["room", "package"].includes(get("kind")) ? (get("kind") as "room" | "package") : "contact";
  // People never fill in the hidden field, and need more than two seconds for the rest.
  if (get("website") || Date.now() - Number(get("opened") || Date.now()) < 2000)
    return { ...base, problem: "Your enquiry could not be sent. Please wait a moment and try again, or call the hotel." };

  const errors = checkEnquiry({ ...values, checkIn: values.checkIn, checkOut: values.checkOut } as Parameters<typeof checkEnquiry>[0], await hotelToday(), kind !== "contact");
  const [type, id] = values.item.split(":");
  const item = type === "room" ? (await getRooms()).find((r) => String(r.id) === id) : type === "package" ? (await getPackages()).find((p) => String(p.id) === id) : undefined;
  if (!item && (kind !== "contact" || values.item)) errors.item = "Choose a room or a package from the list.";
  if (Object.keys(errors).length) return { ...base, errors };
  if (await tooMany("enquiry", 8, 60)) return { ...base, problem: "Too many enquiries from this connection. Please wait a while, or call the hotel." };

  const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I/L
  const reference = "HD-" + Array.from({ length: 6 }, () => letters[randomInt(letters.length)]).join("");
  const d = await db(), s = await getSettings();
  const to = s.alert_to.split(",").map((a) => a.trim()).filter(isEmail);
  const alert = mailReady() && to.length > 0;
  const { rows } = await d.query<{ id: number }>(
    `insert into enquiries (reference, kind, item_id, item_name, name, phone, email, check_in, check_out, guests, message, alert)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning id`,
    [reference, item ? type : "contact", item?.id ?? null, item?.name ?? "", values.name, values.phone, values.email, values.checkIn, values.checkOut,
      values.guests ? Number(values.guests) : null, values.message, alert ? "sending" : "off"]);

  // The guest does not wait for the emails. If one fails, the query itself is already saved and shows that.
  after(async () => {
    const facts = [
      item && `About: ${item.name}`, values.checkIn && `Dates: ${showDate(values.checkIn)} to ${showDate(values.checkOut)}`,
      values.guests && `Guests: ${values.guests}`, values.message && `\n${values.message}`,
    ].filter(Boolean).join("\n");
    if (alert) {
      const ok = await sendMail({
        to: to.join(", "), replyTo: values.email, subject: `New query ${reference}${item ? `: ${item.name}` : ""}`,
        text: `${values.name}\n${values.phone}\n${values.email}\n\n${facts}\n\nOpen it: ${siteUrl()}/admin/queries/${rows[0].id}`,
      }).then(() => true, (e) => { console.error("Query alert not sent:", e.message); return false; });
      await d.query("update enquiries set alert = $2 where id = $1", [rows[0].id, ok ? "sent" : "failed"]);
    }
    if (mailReady() && s.send_confirmation === "yes")
      await sendMail({
        to: values.email, replyTo: to[0], subject: `We received your enquiry ${reference}`,
        text: `Hello,\n\nHotel Danfe received your enquiry and will reply by phone or email. Nothing is booked until the hotel confirms it with you.\n\nReference: ${reference}\n${item ? `About: ${item.name}\n` : ""}${values.checkIn ? `Dates: ${showDate(values.checkIn)} to ${showDate(values.checkOut)}\n` : ""}\nIf you did not send this enquiry, you can ignore this email.\n\nHotel Danfe`,
      }).catch((e) => console.error("Guest confirmation not sent:", e.message));
  });
  return { stamp: base.stamp, reference };
}
