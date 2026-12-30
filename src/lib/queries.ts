import type { Queryable } from "./db.ts";
import { isDate } from "./dates.ts";
export const statuses = { new: "New", contacted: "Contacted", confirmed: "Confirmed", closed: "Closed" } as const;
export type Status = keyof typeof statuses;
export type Enquiry = { id: number; reference: string; kind: string; item_id: number | null; item_name: string; name: string; phone: string; email: string; check_in: string; check_out: string; guests: number | null; message: string; status: Status; alert: string; created_at: Date; first_reply_at: Date | null };
export type QueryFilter = { q?: string; status?: string; from?: string; to?: string };

/** Finds queries for the list and for the CSV download, so both always match. */
export async function findQueries(db: Queryable, f: QueryFilter, zone: string, limit: number, offset = 0): Promise<{ rows: Enquiry[]; total: number }> {
  const where: string[] = [], params: unknown[] = [];
  const add = (sql: string, value: unknown) => { params.push(value); where.push(sql.replaceAll("?", `$${params.length}`)); };
  const q = f.q?.trim().slice(0, 100);
  if (q) add("concat_ws(' ', name, email, phone, reference, item_name, message) ilike ?", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
  if (f.status && f.status in statuses) add("status = ?", f.status);
  if (f.from && isDate(f.from)) add(`(created_at at time zone '${zoneName(zone)}')::date >= ?::text::date`, f.from);
  if (f.to && isDate(f.to)) add(`(created_at at time zone '${zoneName(zone)}')::date <= ?::text::date`, f.to);
  const cond = where.length ? `where ${where.join(" and ")}` : "";
  const [{ rows }, count] = await Promise.all([
    db.query<Enquiry>(`select * from enquiries ${cond} order by created_at desc, id desc limit ${Math.floor(limit)} offset ${Math.floor(offset)}`, params),
    db.query<{ n: number }>(`select count(*)::int as n from enquiries ${cond}`, params),
  ]);
  return { rows, total: count.rows[0].n };
}
/** Only real time zone names may become part of a query. */
export const zoneName = (zone: string) => { try { return new Intl.DateTimeFormat("en", { timeZone: zone || "UTC" }).resolvedOptions().timeZone.replace(/[^\w/+-]/g, ""); } catch { return "UTC"; } };
