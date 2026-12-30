import { connection } from "next/server";
import { cache } from "react";
import { getDb } from "./db";
import { todayIn } from "./dates";

/** Hotel details that staff fill in at /staff/details. Empty means "not given yet". */
export const detailFields = {
  address: "Address", phone: "Phone", email: "Email", directions: "How to get here", map_url: "Map link",
  check_in_time: "Check-in time", check_out_time: "Check-out time", cancellation: "Cancellation policy",
  about: "About the hotel", currency: "Currency", timezone: "Time zone",
} as const;
export type Details = Record<keyof typeof detailFields, string>;
export type Photo = { id: number; alt: string; room_id: number | null };
export type Room = {
  id: number; slug: string; name: string; summary: string; description: string; beds: string; features: string;
  max_guests: number; quantity: number; price: string | null; is_sample: boolean; is_visible: boolean; position: number;
  photos: Photo[];
};

// "connection()" makes every page read fresh data per visit, not once at build time.
export async function db() {
  await connection();
  return getDb();
}

export const getDetails = cache(async (): Promise<Details> => {
  const { rows } = await (await db()).query("select key, value from settings where key <> 'secret'");
  const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return Object.fromEntries(Object.keys(detailFields).map((k) => [k, saved[k] ?? ""])) as Details;
});
export const hotelToday = async () => todayIn((await getDetails()).timezone || "UTC");

export const getPhotos = cache(async (): Promise<Photo[]> =>
  (await (await db()).query<Photo>("select id, alt, room_id from photos order by position, id")).rows);

export const getRooms = cache(async (includeHidden = false): Promise<Room[]> => {
  const [{ rows }, photos] = await Promise.all([
    (await db()).query(
      `select id, slug, name, summary, description, beds, features, max_guests, quantity, price::text,
        is_sample, is_visible, position from rooms where is_visible or $1 order by position, id`, [includeHidden]),
    getPhotos(),
  ]);
  return rows.map((r) => ({ ...r, photos: photos.filter((p) => p.room_id === r.id) })) as Room[];
});
