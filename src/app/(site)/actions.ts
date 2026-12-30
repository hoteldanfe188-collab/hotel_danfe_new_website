"use server";
import type { FormState } from "@/components/Form";
import { tooMany } from "@/lib/auth";
import { createBooking, findBooking, isEmail, isPhone, type Booking } from "@/lib/booking";
import { db, getDetails, hotelToday } from "@/lib/hotel";

export type BookingState = FormState & { booking?: Booking };

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const number = (form: FormData, name: string) => (/^\d{1,9}$/.test(text(form, name)) ? Number(text(form, name)) : NaN);
const values = (form: FormData) =>
  Object.fromEntries([...form].filter(([k, v]) => typeof v === "string" && !k.startsWith("$")).map(([k, v]) => [k, String(v).slice(0, 5000)]));
const slowDown = "Too many tries from this connection. Please wait a while, or contact the hotel directly.";

export async function requestBooking(_: BookingState, form: FormData): Promise<BookingState> {
  const base = { stamp: Date.now(), values: values(form) };
  if (text(form, "website")) return { ...base, problem: "Your request could not be sent. Please contact the hotel directly." };
  if (await tooMany("book", 15, 60)) return { ...base, problem: slowDown };
  const result = await createBooking(await db(), {
    roomId: number(form, "roomId"), checkIn: text(form, "checkIn"), checkOut: text(form, "checkOut"),
    rooms: number(form, "rooms"), guests: number(form, "guests"),
    name: text(form, "name"), email: text(form, "email"), phone: text(form, "phone"), message: text(form, "message"),
  }, await hotelToday(), (await getDetails()).currency);
  if ("errors" in result) return { ...base, errors: result.errors };
  return { stamp: base.stamp, booking: forGuest(result.booking) };
}

export async function lookUpBooking(_: BookingState, form: FormData): Promise<BookingState> {
  const base = { stamp: Date.now(), values: values(form) };
  if (await tooMany("lookup", 20, 60)) return { ...base, problem: slowDown };
  const booking = await findBooking(await db(), text(form, "reference"), text(form, "email"));
  return booking ? { ...base, booking: forGuest(booking) }
    : { ...base, problem: "No booking matches that reference and email address. Check both and try again." };
}
// Staff notes are private, so they never leave the server.
const forGuest = (b: Booking): Booking => ({ ...b, staff_note: "" });

export async function sendMessage(_: FormState, form: FormData): Promise<FormState> {
  const base = { stamp: Date.now(), values: values(form) };
  const [name, email, phone, message] = ["name", "email", "phone", "message"].map((k) => text(form, k));
  if (text(form, "website")) return { ...base, problem: "Your message could not be sent. Please contact the hotel directly." };
  const errors: Record<string, string> = {};
  if (!name || name.length > 120) errors.name = "Enter your name.";
  if (!isEmail(email)) errors.email = "Enter an email address, such as name@example.com.";
  if (phone && !isPhone(phone)) errors.phone = "Enter a phone number, or leave this empty.";
  if (!message || message.length > 4000) errors.message = "Write your message, up to 4,000 characters.";
  if (Object.keys(errors).length) return { ...base, errors };
  if (await tooMany("message", 10, 60)) return { ...base, problem: slowDown };
  await (await db()).query("insert into messages (name, email, phone, message) values ($1,$2,$3,$4)", [name, email, phone, message]);
  return { stamp: base.stamp, done: "Thank you. Your message has reached the hotel." };
}
