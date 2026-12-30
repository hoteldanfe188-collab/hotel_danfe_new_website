import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { db } from "@/lib/hotel";
import { logOut } from "../actions";
export const metadata: Metadata = { title: "Staff area", robots: { index: false } };
export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  await requireStaff();
  const { rows } = await (await db()).query(`select (select count(*)::int from bookings where status = 'new') as bookings,
    (select count(*)::int from messages where not is_done) as messages`);
  const count = (n: number) => n > 0 && <span className="count">{n}</span>;
  return (
    <>
      <header className="top staff">
        <Link className="logo" href="/staff">Hotel Danfe staff</Link>
        <nav className="staff-menu" aria-label="Staff">
          <Link href="/staff">Bookings {count(rows[0].bookings)}</Link>
          <Link href="/staff/messages">Messages {count(rows[0].messages)}</Link>
          <Link href="/staff/rooms">Rooms</Link>
          <Link href="/staff/photos">Photos</Link>
          <Link href="/staff/details">Hotel details</Link>
          <Link href="/">View website</Link>
          <form action={logOut}><button className="link">Sign out</button></form>
        </nav>
      </header>
      <main className="band">{children}</main>
    </>
  );
}
