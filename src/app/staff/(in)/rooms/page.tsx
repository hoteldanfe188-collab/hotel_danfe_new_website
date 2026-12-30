import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { getDetails, getRooms } from "@/lib/hotel";
import { money } from "@/lib/money";
export default async function StaffRooms() {
  await requireStaff();
  const [rooms, d] = await Promise.all([getRooms(true), getDetails()]);
  return (
    <>
      <div className="heading"><h1>Rooms</h1><Link className="button" href="/staff/rooms/new">Add a room type</Link></div>
      {!d.currency && <p className="note bad">Prices stay hidden until you choose a currency in <Link href="/staff/details">Hotel details</Link>.</p>}
      <ul className="records">
        {rooms.map((r) => (
          <li key={r.id}>
            <div><h2>{r.name} {r.is_sample && <span className="tag">Sample</span>} {!r.is_visible && <span className="tag">Hidden</span>}</h2><p>{r.summary}</p></div>
            <p>{r.quantity} {r.quantity === 1 ? "room" : "rooms"}, up to {r.max_guests} guests each<br />{r.price ? `${money(r.price, d.currency) ?? r.price} a night` : "No price yet"}</p>
            <p><Link className="button plain" href={`/staff/rooms/${r.id}`}>Edit<span className="sr"> {r.name}</span></Link></p>
          </li>
        ))}
      </ul>
    </>
  );
}
