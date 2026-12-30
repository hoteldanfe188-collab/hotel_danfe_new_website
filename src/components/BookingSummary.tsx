import type { Booking } from "@/lib/booking";
import { nightsBetween, showDate } from "@/lib/dates";
import { money } from "@/lib/money";

export const statusText = {
  new: "Waiting for the hotel to reply", confirmed: "Confirmed", declined: "Not available", cancelled: "Cancelled",
} as const;

export function BookingSummary({ booking: b }: { booking: Booking }) {
  const nights = nightsBetween(b.check_in, b.check_out);
  const total = b.price === null ? null : money(Number(b.price) * nights * b.rooms, b.currency);
  return (
    <dl className="facts">
      <div><dt>Reference</dt><dd><strong className="reference">{b.reference}</strong></dd></div>
      <div><dt>Status</dt><dd>{statusText[b.status]}</dd></div>
      <div><dt>Room</dt><dd>{b.rooms > 1 && `${b.rooms} × `}{b.room_name}</dd></div>
      <div><dt>Arrival</dt><dd>{showDate(b.check_in)}</dd></div>
      <div><dt>Departure</dt><dd>{showDate(b.check_out)} ({nights} {nights === 1 ? "night" : "nights"})</dd></div>
      <div><dt>Guests</dt><dd>{b.guests}</dd></div>
      <div><dt>Estimated total</dt><dd>{total ?? "The hotel will tell you the price"}</dd></div>
    </dl>
  );
}
