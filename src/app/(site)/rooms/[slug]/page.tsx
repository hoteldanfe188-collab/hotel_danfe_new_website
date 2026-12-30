import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { roomPrice } from "@/components/RoomList";
import { RoomPicture } from "@/components/RoomPicture";
import { getDetails, getRooms } from "@/lib/hotel";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const room = (await getRooms()).find((r) => r.slug === slug);
  return room ? { title: room.name, description: room.summary } : { title: "Room not found" };
}
export default async function RoomPage({ params }: Props) {
  const { slug } = await params;
  const [rooms, d] = await Promise.all([getRooms(), getDetails()]);
  const index = rooms.findIndex((r) => r.slug === slug);
  if (index < 0) notFound();
  const room = rooms[index];
  const features = room.features.split("\n").map((f) => f.trim()).filter(Boolean);
  return (
    <article className="band">
      <p><Link href="/rooms">All rooms</Link></p>
      <div className="split wide-left">
        <div>
          <RoomPicture room={room} index={index} />
          {room.photos.length > 1 && (
            <div className="strip small">{room.photos.slice(1).map((p) => <img key={p.id} src={`/photos/${p.id}`} alt={p.alt} loading="lazy" />)}</div>
          )}
          {!room.photos.length && <p className="soft">This is a drawing. Photos of the room will be added.</p>}
        </div>
        <div>
          <h1>{room.name} {room.is_sample && <span className="tag">Sample</span>}</h1>
          <p className="lines">{room.description || room.summary}</p>
          <dl className="facts">
            {room.beds && <div><dt>Beds</dt><dd>{room.beds}</dd></div>}
            <div><dt>Guests</dt><dd>Up to {room.max_guests}</dd></div>
            <div><dt>Price</dt><dd>{roomPrice(room, d.currency)}</dd></div>
            {d.check_in_time && <div><dt>Check-in</dt><dd>{d.check_in_time}</dd></div>}
            {d.check_out_time && <div><dt>Check-out</dt><dd>{d.check_out_time}</dd></div>}
          </dl>
          {features.length > 0 && <><h2>In the room</h2><ul className="features">{features.map((f) => <li key={f}>{f}</li>)}</ul></>}
          <p><Link className="button" href={`/book?room=${room.slug}`}>Request this room</Link></p>
        </div>
      </div>
    </article>
  );
}
