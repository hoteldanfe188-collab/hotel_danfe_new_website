import { requireStaff } from "@/lib/auth";
import { getPhotos, getRooms } from "@/lib/hotel";
import { deletePhoto } from "../../actions";
import { PhotoForm } from "./PhotoForm";
export default async function StaffPhotos() {
  await requireStaff();
  const [photos, rooms] = await Promise.all([getPhotos(), getRooms(true)]);
  return (
    <>
      <h1>Photos</h1>
      <div className="split">
        <PhotoForm rooms={rooms.map(({ id, name }) => ({ id, name }))} />
        <p className="soft">The first photo of a room becomes its main picture. Every photo also appears in the gallery. Use only photos you took or have permission to use.</p>
      </div>
      {photos.length === 0 && <p>No photos yet.</p>}
      <ul className="gallery">
        {photos.map((p) => (
          <li key={p.id}>
            <img src={`/photos/${p.id}`} alt={p.alt} loading="lazy" />
            <p>{p.alt}<br /><span className="soft">{rooms.find((r) => r.id === p.room_id)?.name ?? "The hotel"}</span></p>
            <details><summary>Delete</summary><form action={deletePhoto}><input type="hidden" name="id" value={p.id} /><button className="button plain">Yes, delete this photo</button></form></details>
          </li>
        ))}
      </ul>
    </>
  );
}
