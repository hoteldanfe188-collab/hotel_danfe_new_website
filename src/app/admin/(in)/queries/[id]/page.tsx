import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NoteForm, StatusForm } from "@/components/admin/QueryForms";
import { requireUser } from "@/lib/auth";
import { nightsBetween, showDate } from "@/lib/dates";
import { db, getSettings } from "@/lib/hotel";
import { statuses, type Enquiry } from "@/lib/queries";
import { deleteQuery } from "../../actions";
export const metadata: Metadata = { title: "Query" };
const alerts = { off: "Email alerts are not set up", sending: "Email alert is being sent", sent: "Email alert sent", failed: "The email alert could not be sent" } as Record<string, string>;
export default async function Query({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(), { id } = await params;
  if (!/^\d{1,9}$/.test(id)) notFound();
  const d = await db(), [{ rows }, notes, s] = await Promise.all([d.query<Enquiry>("select * from enquiries where id = $1", [id]), d.query("select * from enquiry_notes where enquiry_id = $1 order by created_at desc, id desc", [id]), getSettings()]);
  const e = rows[0];
  if (!e) notFound();
  const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: s.timezone || "UTC" });
  const nights = e.check_in ? nightsBetween(e.check_in, e.check_out) : 0, digits = e.phone.replace(/\D/g, "");
  return (
    <>
      <p className="trail"><Link href="/admin/queries">Queries</Link></p>
      <div className="head"><h1>{e.name}</h1><span className={`status ${e.status}`}>{statuses[e.status]}</span></div>
      <div className="two">
        <div className="glass panel">
          <div className="buttons"><a className="button" href={`tel:${e.phone.replace(/[^+\d]/g, "")}`}>Call</a><a className="button plain" href={`mailto:${e.email}?subject=${encodeURIComponent(`Hotel Danfe, your enquiry ${e.reference}`)}`}>Email</a>{e.phone.startsWith("+") && <a className="button plain" href={`https://wa.me/${digits}`} target="_blank" rel="noopener">WhatsApp</a>}</div>
          <dl className="facts">
            <div><dt>Phone</dt><dd>{e.phone}</dd></div><div><dt>Email</dt><dd>{e.email}</dd></div><div><dt>About</dt><dd>{e.item_name || "General question"}</dd></div>
            <div><dt>Check-in</dt><dd>{e.check_in ? showDate(e.check_in) : "No date"}</dd></div><div><dt>Check-out</dt><dd>{e.check_out ? `${showDate(e.check_out)} (${nights} ${nights === 1 ? "night" : "nights"})` : "No date"}</dd></div>
            <div><dt>Guests</dt><dd>{e.guests ?? "Not given"}</dd></div><div><dt>Reference</dt><dd>{e.reference}</dd></div><div><dt>Sent</dt><dd>{when.format(e.created_at)}</dd></div><div><dt>Alert</dt><dd>{alerts[e.alert]}</dd></div>
          </dl>
          {e.message && <><h2>Message</h2><p className="lines">{e.message}</p></>}
        </div>
        <div>
          <div className="glass panel"><h2>Status</h2><StatusForm id={e.id} status={e.status} /></div>
          <div className="glass panel"><h2>Internal notes</h2><NoteForm id={e.id} /><ul className="notes">{notes.rows.map((n) => <li key={n.id}><p className="lines">{n.body}</p><small>{n.author}, {when.format(n.created_at)}</small></li>)}</ul></div>
          {user.role === "owner" && <details className="glass panel danger"><summary>Delete this query</summary><p>This removes the guest’s details and all notes. It can’t be undone.</p><form action={deleteQuery}><input type="hidden" name="id" value={e.id} /><button className="button red">Delete for good</button></form></details>}
        </div>
      </div>
    </>
  );
}
