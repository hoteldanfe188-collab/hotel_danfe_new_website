import type { Metadata } from "next";
import { addDays, isDate, nightsBetween } from "@/lib/dates";
import { roomsFree } from "@/lib/booking";
import { db, getDetails, getRooms, hotelToday } from "@/lib/hotel";
import { BookingForm } from "./BookingForm";
export const metadata: Metadata = { title: "Book a room", description: "Send a booking request to Hotel Danfe. No payment on this website." };

export default async function Book({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const get = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : "");
  const [rooms, d, today] = await Promise.all([getRooms(), getDetails(), hotelToday()]);
  const checkIn = isDate(get("checkIn")) ? get("checkIn") : "";
  const checkOut = isDate(get("checkOut")) ? get("checkOut") : "";
  const datesWork = checkIn >= today && checkOut > checkIn && nightsBetween(checkIn, checkOut) <= 60;
  const database = await db();
  const free = datesWork
    ? Object.fromEntries(await Promise.all(rooms.map(async (r) => [r.id, await roomsFree(database, r.id, checkIn, checkOut)] as const)))
    : null;
  return (
    <section className="band narrow">
      <h1>Request a booking</h1>
      <p>Tell us your dates and we will contact you to confirm. You don’t pay anything on this website.</p>
      {rooms.length === 0 ? <p>Online requests open soon. Please contact the hotel directly.</p> : (
        <BookingForm key={checkIn + checkOut} today={today} tomorrow={addDays(today, 1)} currency={d.currency} cancellation={d.cancellation}
          free={free} rooms={rooms.map(({ id, name, price, max_guests, is_sample }) => ({ id, name, price, max_guests, is_sample }))}
          start={{ checkIn, checkOut, guests: /^\d{1,2}$/.test(get("guests")) ? get("guests") : "2", rooms: "1",
            roomId: String(rooms.find((r) => r.slug === get("room"))?.id ?? "") }} />
      )}
    </section>
  );
}
