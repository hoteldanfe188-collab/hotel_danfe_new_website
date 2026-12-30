import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { getRooms } from "@/lib/hotel";
import { RoomForm } from "./RoomForm";
export default async function EditRoom({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;
  const rooms = await getRooms(true);
  const room = rooms.find((r) => String(r.id) === id);
  if (!room && id !== "new") notFound();
  return (
    <div className="narrow">
      <p><Link href="/staff/rooms">All rooms</Link></p>
      <h1>{room ? `Edit ${room.name}` : "Add a room type"}</h1>
      {room?.is_sample && <p className="note">These are sample details. Once you save, the “Sample” label disappears from the website.</p>}
      <RoomForm room={room ? { ...room, photos: [] } : null} position={rooms.length + 1} />
    </div>
  );
}
