import Link from "next/link";
import type { Room } from "@/lib/hotel";
import { money } from "@/lib/money";
import { RoomPicture } from "./RoomPicture";

export const roomPrice = (r: Room, currency: string) => {
  const p = money(r.price, currency);
  return p ? <><strong>{p}</strong> a night</> : <>Price on request</>;
};

export function RoomList({ rooms, currency }: { rooms: Room[]; currency: string }) {
  if (!rooms.length) return <p>Rooms will be listed here soon. Please <Link href="/contact">contact us</Link> in the meantime.</p>;
  return (
    <ul className="rooms">
      {rooms.map((r, i) => (
        <li key={r.id}>
          <RoomPicture room={r} index={i} />
          <h3><Link href={`/rooms/${r.slug}`}>{r.name}</Link> {r.is_sample && <span className="tag">Sample</span>}</h3>
          <p>{r.summary}</p>
          <p className="soft">{r.beds && `${r.beds}. `}Sleeps {r.max_guests}.</p>
          <p>{roomPrice(r, currency)}</p>
        </li>
      ))}
    </ul>
  );
}
