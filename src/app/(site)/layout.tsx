import type { Metadata } from "next";
import Link from "next/link";
import "../globals.css";
import { Menu } from "@/components/Menu";
import { Visit } from "@/components/Visit";
import { getLeftovers, getSettings, lines, photosOf } from "@/lib/hotel";

// Until the made-up details are replaced, search engines are asked not to list the site.
export async function generateMetadata(): Promise<Metadata> {
  return (await getLeftovers()).length ? { robots: { index: false } } : {};
}
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, leftovers, logo] = await Promise.all([getSettings(), getLeftovers(), photosOf("brand:logo")]);
  const whatsapp = s.whatsapp.replace(/\D/g, "");
  const social = [["Facebook", s.facebook], ["Instagram", s.instagram], ["TikTok", s.tiktok], ["Google", s.google_business]].filter(([, url]) => url);
  const extras = s.dining || s.events || s.nearby;
  return (
    <>
      <a className="skip" href="#main">Skip to the page content</a>
      {leftovers.length > 0 && <p className="preview">Preview of the new website. Some details are samples and will change.</p>}
      <header className="top">
        <Link className="logo" href="/"><img src={logo.length ? `/photos/${logo.at(-1)!.id}` : "/danfe/mark.webp"} alt="" width="44" height="44" /> Hotel Danfe</Link>
        <Menu extras={Boolean(extras)} />
      </header>
      <main id="main">{children}</main>
      <footer className="band night">
        <div className="foot">
          <div>
            <p className="logo">Hotel Danfe</p>
            {lines(s.address).map((l) => <p key={l}>{l}</p>)}
            {s.phone && <p><a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a></p>}
            {s.email && <p><a href={`mailto:${s.email}`}>{s.email}</a></p>}
          </div>
          <nav aria-label="The hotel">
            <Link href="/rooms">Rooms</Link><Link href="/packages">Packages</Link><Link href="/gallery">Gallery</Link>
            {extras && <Link href="/experiences">Dining and nearby</Link>}<Link href="/contact">Contact</Link>
          </nav>
          <nav aria-label="Good to know">
            <Link href="/faqs">FAQs</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/cancellation">Cancellation</Link>
            <a href="/admin" rel="nofollow">Staff sign-in</a>
          </nav>
          {social.length > 0 && <nav aria-label="Elsewhere">{social.map(([name, url]) => <a key={name} href={url} rel="noopener">{name}</a>)}</nav>}
        </div>
      </footer>
      {whatsapp.length > 6 && <a className="whatsapp" href={`https://wa.me/${whatsapp}`} rel="noopener">WhatsApp</a>}
      <Visit />
    </>
  );
}
