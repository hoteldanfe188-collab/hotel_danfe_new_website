import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { showDate } from "@/lib/dates";
import { db, getSettings } from "@/lib/hotel";
import { findQueries, statuses, type Status } from "@/lib/queries";
export const metadata: Metadata = { title: "Queries" };
const EACH = 25;
export default async function Queries({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser();
  const all = await searchParams, f = { q: all.q ?? "", status: all.status ?? "", from: all.from ?? "", to: all.to ?? "" };
  const zone = (await getSettings()).timezone || "UTC", asked = Math.max(1, Number(all.page) || 1);
  const { rows, total } = await findQueries(await db(), f, zone, EACH, (asked - 1) * EACH), last = Math.max(1, Math.ceil(total / EACH));
  const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: zone });
  const link = (extra: Record<string, string>, base = "/admin/queries") => `${base}?${new URLSearchParams(Object.entries({ ...f, ...extra }).filter(([, v]) => v))}`;
  return (
    <>
      <div className="head"><h1>Queries</h1><a className="button plain" href={link({}, "/admin/queries/export")} download>Download CSV</a></div>
      <form className="glass panel filterbar">
        <label>Search<input type="search" name="q" defaultValue={f.q} /></label>
        <label>Status<select name="status" defaultValue={f.status}><option value="">All</option>{Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Sent from<input type="date" name="from" defaultValue={f.from} /></label>
        <label>Sent until<input type="date" name="to" defaultValue={f.to} /></label>
        <button className="button">Show</button>{Object.values(f).some(Boolean) && <Link className="button plain" href="/admin/queries">Clear</Link>}
      </form>
      <div className="glass panel flat">
        {rows.length === 0 ? <p className="pad">{Object.values(f).some(Boolean) ? "No queries match these filters." : "No queries yet. They appear here as soon as a guest sends one."}</p> : (
          <div className="scroll"><table>
            <thead><tr><th scope="col">Guest</th><th scope="col">About</th><th scope="col">Stay</th><th scope="col">Guests</th><th scope="col">Sent</th><th scope="col">Status</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id}><th scope="row"><Link href={`/admin/queries/${r.id}`}>{r.name}</Link><small>{r.phone}</small></th><td>{r.item_name || "General question"}<small>{r.reference}</small></td>
                <td>{r.check_in ? <>{showDate(r.check_in)}<small>to {showDate(r.check_out)}</small></> : "No dates"}</td><td className="num">{r.guests ?? ""}</td><td>{when.format(r.created_at)}</td>
                <td><span className={`status ${r.status}`}>{statuses[r.status as Status]}</span>{r.alert === "failed" && <small>Email alert failed</small>}</td></tr>))}</tbody>
          </table></div>)}
      </div>
      <p className="pages">{total} {total === 1 ? "query" : "queries"}{last > 1 && <>, page {asked} of {last} {asked > 1 && <Link href={link({ page: String(asked - 1) })}>Newer</Link>} {asked < last && <Link href={link({ page: String(asked + 1) })}>Older</Link>}</>}</p>
    </>
  );
}
