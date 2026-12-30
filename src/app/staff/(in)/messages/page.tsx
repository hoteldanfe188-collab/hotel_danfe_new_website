import { requireStaff } from "@/lib/auth";
import { db, getDetails } from "@/lib/hotel";
import { toggleMessage } from "../../actions";
export default async function Messages() {
  await requireStaff();
  const { rows } = await (await db()).query("select * from messages order by is_done, created_at desc limit 300");
  const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: (await getDetails()).timezone || "UTC" });
  return (
    <>
      <h1>Messages</h1>
      {rows.length === 0 && <p>No messages yet. What guests send from the contact page appears here.</p>}
      <ul className="records">
        {rows.map((m) => (
          <li key={m.id} className={m.is_done ? "done" : undefined}>
            <div><h2>{m.name}</h2><p><a href={`mailto:${m.email}`}>{m.email}</a>{m.phone && <><br /><a href={`tel:${m.phone.replace(/[^+\d]/g, "")}`}>{m.phone}</a></>}</p><p className="soft">{when.format(m.created_at)}</p></div>
            <p className="lines">{m.message}</p>
            <form action={toggleMessage}><input type="hidden" name="id" value={m.id} /><button className="button plain">{m.is_done ? "Mark as not answered" : "Mark as answered"}</button></form>
          </li>
        ))}
      </ul>
    </>
  );
}
