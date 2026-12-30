import type { Metadata } from "next";
import Link from "next/link";
import { Menu } from "@/components/Menu";
import { getDetails, getRooms } from "@/lib/hotel";

// Until the real details are in, search engines are asked not to list the site.
async function isPreview() {
  const [rooms, d] = await Promise.all([getRooms(), getDetails()]);
  return rooms.some((r) => r.is_sample) || !d.address || !(d.phone || d.email);
}
export async function generateMetadata(): Promise<Metadata> {
  return (await isPreview()) ? { robots: { index: false } } : {};
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const d = await getDetails();
  return (
    <>
      <a className="skip" href="#main">Skip to the page content</a>
      {(await isPreview()) && <p className="preview">Preview of the new website. Rooms marked “Sample” are examples, and some hotel details are still to be added.</p>}
      <header className="top">
        <Link className="logo" href="/">
          <img src="/icon.svg" alt="" width="40" height="40" /> Hotel Danfe
        </Link>
        <Menu />
      </header>
      <main id="main">{children}</main>
      <footer className="band night">
        <div className="foot">
          <div>
            <p className="logo">Hotel Danfe</p>
            {d.address && <p className="lines">{d.address}</p>}
            {d.phone && <p><a href={`tel:${d.phone.replace(/[^+\d]/g, "")}`}>{d.phone}</a></p>}
            {d.email && <p><a href={`mailto:${d.email}`}>{d.email}</a></p>}
          </div>
          <nav aria-label="More pages">
            <Link href="/book">Book a room</Link>
            <Link href="/my-booking">Check my booking</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/staff" prefetch={false}>Staff sign-in</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
