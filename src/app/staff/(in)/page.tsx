import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { listBookings, type Status } from "@/lib/booking";
import { nightsBetween, showDate } from "@/lib/dates";
import { db, getDetails } from "@/lib/hotel";
import { money } from "@/lib/money";
import { BookingActions } from "./BookingActions";

const tabs: [Status, string, string][] = [
  ["new", "New requests", "No new requests. When a guest sends one, it appears here."],
  ["confirmed", "Confirmed", "No confirmed bookings yet."],
  ["declined", "Declined", "No declined requests."],
  ["cancelled", "Cancelled", "No cancelled bookings."],
];
export default async function Bookings({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requireStaff();
  const { show } = await searchParams;
  const [status, , empty] = tabs.find(([s]) => s === show) ?? tabs[0];
  const [bookings, d] = await Promise.all([listBookings(await db(), status), getDetails()]);
  const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: d.timezone || "UTC" });
  return (
    <>
      <h1>Bookings</h1>
      <nav className="tabs" aria-label="Booking status">
        {tabs.map(([s, name]) => <Link key={s} href={`/staff?show=${s}`} aria-current={s === status ? "page" : undefined}>{name}</Link>)}
      </nav>
      {status === "new" && bookings.length > 0 && <p className="soft">The site does not email guests yet. Call or write to them, then mark the request here.</p>}
      {bookings.length === 0 && <p>{empty}</p>}
      <ul className="records">
        {bookings.map((b) => {
          const nights = nightsBetween(b.check_in, b.check_out);
          const total = b.price && money(Number(b.price) * nights * b.rooms, b.currency);
          return (
            <li key={b.id}>
              <div>
                <h2>{b.name}</h2>
                <p><a href={`tel:${b.phone.replace(/[^+\d]/g, "")}`}>{b.phone}</a><br /><a href={`mailto:${b.email}?subject=${encodeURIComponent(`Hotel Danfe booking ${b.reference}`)}`}>{b.email}</a></p>
                <p className="soft">{b.reference}<br />Sent {when.format(b.created_at)}</p>
              </div>
              <div>
                <p><strong>{showDate(b.check_in)} to {showDate(b.check_out)}</strong><br />{nights} {nights === 1 ? "night" : "nights"}, {b.rooms} × {b.room_name}, {b.guests} {b.guests === 1 ? "guest" : "guests"}{total && <><br />Estimated total {total}</>}</p>
                {b.message && <blockquote className="lines">{b.message}</blockquote>}
              </div>
              <BookingActions id={b.id} status={b.status} note={b.staff_note} />
            </li>
          );
        })}
      </ul>
    </>
  );
}
