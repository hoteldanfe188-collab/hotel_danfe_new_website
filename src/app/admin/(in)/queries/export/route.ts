import { requireUser } from "@/lib/auth";
import { csvCell } from "@/lib/check";
import { db, getSettings, hotelToday } from "@/lib/hotel";
import { findQueries, statuses } from "@/lib/queries";
export async function GET(request: Request) {
  await requireUser();
  const f = Object.fromEntries(new URL(request.url).searchParams), zone = (await getSettings()).timezone || "UTC";
  const { rows } = await findQueries(await db(), f, zone, 50000);
  const when = new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeStyle: "short", timeZone: zone });
  const table = [["Reference", "Sent", "Status", "About", "Name", "Phone", "Email", "Check-in", "Check-out", "Guests", "Message"],
    ...rows.map((r) => [r.reference, when.format(r.created_at), statuses[r.status], r.item_name || "General question", r.name, r.phone, r.email, r.check_in, r.check_out, r.guests, r.message])];
  // The first character tells Excel to read the file as UTF-8, so Nepali text stays readable.
  return new Response("\ufeff" + table.map((r) => r.map(csvCell).join(",")).join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="queries-${await hotelToday()}.csv"`, "Cache-Control": "no-store" } });
}
