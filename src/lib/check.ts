import type { FieldDef } from "./fields.ts";
import { isDate, nightsBetween, addDays } from "./dates.ts";

export type Errors = Record<string, string>;
export const isEmail = (s: string) => s.length <= 200 && /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(s);
export const isPhone = (s: string) => s.length <= 40 && /^[+\d][\d\s().-]*$/.test(s) && s.replace(/\D/g, "").length >= 6;
export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
export const cleanText = (v: unknown) => (typeof v === "string" ? v.trim().replace(/\r\n/g, "\n") : "");

/** Turns what a form sent into values for the database, or says what is wrong with each field. */
export function readFields(fields: FieldDef[], form: FormData): { errors: Errors; data: Record<string, string | number | boolean | null> } {
  const errors: Errors = {}, data: Record<string, string | number | boolean | null> = {};
  for (const f of fields) {
    const raw = cleanText(form.get(f.name));
    if (f.type === "check") { data[f.name] = raw === "on"; continue; }
    if (f.required && !raw) { errors[f.name] = `Fill in “${f.label}”.`; continue; }
    if (f.type === "number") {
      const n = Number(raw || f.min || 0), min = f.min ?? 0, max = f.max ?? 9999;
      if (!Number.isInteger(n) || n < min || n > max) errors[f.name] = `Enter a whole number from ${min} to ${max}.`;
      data[f.name] = n;
      continue;
    }
    if (f.type === "price") {
      const p = raw.replace(/,/g, "");
      if (p && !/^\d{1,9}(\.\d{1,2})?$/.test(p)) errors[f.name] = "Enter only the number, such as 2500, or leave this empty.";
      data[f.name] = p || null;
      continue;
    }
    if (f.max && raw.length > f.max) errors[f.name] = `Use at most ${f.max} characters. This has ${raw.length}.`;
    if (raw && f.type === "email" && !isEmail(raw)) errors[f.name] = "Enter an email address, such as name@example.com.";
    if (raw && f.type === "url" && !/^https:\/\/[^\s"<>]+$/.test(raw)) errors[f.name] = "Paste a link that starts with https://";
    if (raw && f.type === "date" && !isDate(raw)) errors[f.name] = "Choose a date.";
    if (raw && f.type === "currency" && !Intl.supportedValuesOf("currency").includes(raw)) errors[f.name] = "Choose a currency from the list.";
    if (raw && f.type === "zone") try { new Intl.DateTimeFormat("en", { timeZone: raw }); } catch { errors[f.name] = "Choose a time zone from the list."; }
    data[f.name] = raw;
  }
  return { errors, data };
}

export type EnquiryInput = { name: string; phone: string; email: string; checkIn: string; checkOut: string; guests: string; message: string };
export function checkEnquiry(e: EnquiryInput, today: string, needsDates: boolean): Errors {
  const errors: Errors = {};
  if (!e.name || e.name.length > 120) errors.name = "Enter your name.";
  if (!isPhone(e.phone)) errors.phone = "Enter a phone number we can reach you on.";
  if (!isEmail(e.email)) errors.email = "Enter an email address, such as name@example.com.";
  if (needsDates || e.checkIn || e.checkOut) {
    if (!isDate(e.checkIn)) errors.checkIn = "Choose a check-in date.";
    else if (e.checkIn < today) errors.checkIn = "This date has already passed.";
    else if (e.checkIn > addDays(today, 730)) errors.checkIn = "Choose a date within the next two years.";
    if (!isDate(e.checkOut)) errors.checkOut = "Choose a check-out date.";
    else if (!errors.checkIn && nightsBetween(e.checkIn, e.checkOut) < 1) errors.checkOut = "Check-out must be after check-in.";
  }
  if ((needsDates || e.guests) && !/^[1-9]\d{0,2}$/.test(e.guests)) errors.guests = "Enter how many guests are coming.";
  if (!needsDates && !e.checkIn && !e.message) errors.message = "Write your question, or choose your dates above.";
  if (e.message.length > 3000) errors.message = "Please keep this under 3,000 characters.";
  return errors;
}

/** One cell of a CSV file. Cells that a spreadsheet would run as a formula are made harmless. */
export function csvCell(v: unknown): string {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s) && !/^\+?[\d\s().-]+$/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
