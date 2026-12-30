import { randomInt } from "node:crypto";
import type { Database, Queryable } from "./db.ts";
import { addDays, isDate, nightsBetween } from "./dates.ts";

export type Status = "new" | "confirmed" | "declined" | "cancelled";
export type BookingInput = {
  roomId: number; checkIn: string; checkOut: string; rooms: number; guests: number;
  name: string; email: string; phone: string; message: string;
};
export type Booking = {
  id: number; reference: string; room_id: number | null; room_name: string; check_in: string; check_out: string;
  rooms: number; guests: number; name: string; email: string; phone: string; message: string;
  price: string | null; currency: string; status: Status; staff_note: string; created_at: Date;
};
export type Errors = Record<string, string>;

export const MAX_NIGHTS = 60;
const columns = `id, reference, room_id, room_name, check_in::text, check_out::text, rooms, guests, name, email, phone,
  message, price::text, currency, status, staff_note, created_at`;

export const isEmail = (s: string) => s.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export const isPhone = (s: string) => s.length <= 40 && /^[+\d][\d\s().-]*$/.test(s) && s.replace(/\D/g, "").length >= 6;

export function checkBooking(b: BookingInput, today: string): Errors {
  const e: Errors = {};
  if (!isDate(b.checkIn)) e.checkIn = "Choose an arrival date.";
  else if (b.checkIn < today) e.checkIn = "The arrival date has already passed.";
  else if (b.checkIn > addDays(today, 730)) e.checkIn = "Choose a date within the next two years.";
  if (!isDate(b.checkOut)) e.checkOut = "Choose a departure date.";
  else if (!e.checkIn && b.checkOut <= b.checkIn) e.checkOut = "Departure must be after arrival.";
  else if (!e.checkIn && nightsBetween(b.checkIn, b.checkOut) > MAX_NIGHTS)
    e.checkOut = `For stays over ${MAX_NIGHTS} nights, please send us a message instead.`;
  if (!Number.isInteger(b.rooms) || b.rooms < 1 || b.rooms > 10) e.rooms = "Choose between 1 and 10 rooms.";
  if (!Number.isInteger(b.guests) || b.guests < 1) e.guests = "Enter how many guests are coming.";
  if (!b.name || b.name.length > 120) e.name = "Enter your name.";
  if (!isEmail(b.email)) e.email = "Enter an email address, such as name@example.com.";
  if (!isPhone(b.phone)) e.phone = "Enter a phone number we can reach you on.";
  if (b.message.length > 2000) e.message = "Please keep this under 2,000 characters.";
  return e;
}

/** Rooms of one type still free on every night of the stay. Only confirmed bookings take a room. */
export async function roomsFree(db: Queryable, roomId: number, checkIn: string, checkOut: string): Promise<number> {
  const { rows } = await db.query<{ free: number }>(
    `select (r.quantity - coalesce((
       select max(n) from (
         select sum(b.rooms) as n
         from generate_series($2::date, $3::date - 1, interval '1 day') as night
         join bookings b on b.room_id = r.id and b.status = 'confirmed'
           and b.check_in <= night::date and b.check_out > night::date
         group by night) per_night), 0))::int as free
     from rooms r where r.id = $1`,
    [roomId, checkIn, checkOut],
  );
  return Math.max(0, rows[0]?.free ?? 0);
}

function newReference() {
  const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I/L
  return "HD-" + Array.from({ length: 8 }, () => letters[randomInt(letters.length)]).join("");
}

/**
 * Saves a booking request with the status "new". Staff then confirm or decline it.
 * To take instant or paid bookings later, this is the one function to change.
 */
export async function createBooking(
  db: Database, input: BookingInput, today: string, currency: string,
): Promise<{ booking: Booking } | { errors: Errors }> {
  const errors = checkBooking(input, today);
  const { rows } = await db.query(
    "select id, name, max_guests, price::text from rooms where id = $1 and is_visible",
    [Number.isInteger(input.roomId) ? input.roomId : 0]);
  const room = rows[0];
  if (!room) errors.roomId = "Choose a room.";
  else if (!errors.guests && !errors.rooms && input.guests > room.max_guests * input.rooms)
    errors.guests = `${room.name} sleeps up to ${room.max_guests}. Add another room or choose a larger one.`;
  if (Object.keys(errors).length) return { errors };

  const free = await roomsFree(db, room.id, input.checkIn, input.checkOut);
  if (free < input.rooms) {
    return { errors: { roomId: free === 0
      ? "This room is full for those dates. Try other dates or another room."
      : `Only ${free} of these ${free === 1 ? "is" : "are"} free for those dates.` } };
  }
  const saved = await db.query<Booking>(
    `insert into bookings (reference, room_id, room_name, check_in, check_out, rooms, guests, name, email, phone, message, price, currency)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) returning ${columns}`,
    [newReference(), room.id, room.name, input.checkIn, input.checkOut, input.rooms, input.guests, input.name,
      input.email, input.phone, input.message, room.price, currency]);
  return { booking: saved.rows[0] };
}

/** Changes a booking's status. Refuses to confirm more rooms than the hotel has. */
export async function setStatus(db: Database, id: number, status: Status): Promise<string | null> {
  return db.transaction(async (tx) => {
    const found = await tx.query("select room_id from bookings where id = $1", [id]);
    if (!found.rows[0]) return "This booking no longer exists.";
    // Lock the room first, so two people confirming at once cannot both take the last one.
    if (found.rows[0].room_id) await tx.query("select id from rooms where id = $1 for update", [found.rows[0].room_id]);
    const { rows } = await tx.query<Booking>(`select ${columns} from bookings where id = $1 for update`, [id]);
    const b = rows[0];
    if (!b) return "This booking no longer exists.";
    if (b.status === status) return null;
    if (status === "confirmed") {
      if (!b.room_id) return "This room type was deleted, so the booking can't be confirmed.";
      const free = await roomsFree(tx, b.room_id, b.check_in, b.check_out);
      if (free < b.rooms) return `Not confirmed: ${free === 0 ? "no" : `only ${free}`} ${b.room_name} free for those dates.`;
    }
    await tx.query("update bookings set status = $2 where id = $1", [id, status]);
    return null;
  });
}

export async function listBookings(db: Queryable, status: Status): Promise<Booking[]> {
  const order = status === "new" ? "created_at" : status === "confirmed" ? "check_in" : "check_in desc";
  return (await db.query<Booking>(`select ${columns} from bookings where status = $1 order by ${order}, id limit 300`, [status])).rows;
}
export async function findBooking(db: Queryable, reference: string, email: string): Promise<Booking | null> {
  const { rows } = await db.query<Booking>(
    `select ${columns} from bookings where reference = $1 and lower(email) = lower($2)`, [reference.toUpperCase(), email]);
  return rows[0] ?? null;
}
