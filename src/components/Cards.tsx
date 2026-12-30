import Link from "next/link";
import { showDate } from "@/lib/dates";
import type { Package, Post, Room } from "@/lib/hotel";
import { money } from "@/lib/money";
import { Cover } from "./Picture";

export const Sample = ({ on }: { on: boolean }) => on && <span className="tag">Sample</span>;
export function Price({ amount, currency, after }: { amount: string | null; currency: string; after: string }) {
  const p = money(amount, currency);
  return p ? <><strong>{p}</strong> {after}</> : <>Price on request</>;
}
export function RoomCards({ rooms, currency }: { rooms: Room[]; currency: string }) {
  return (
    <ul className="cards">
      {rooms.map((r, i) => (
        <li key={r.id}>
          <div className="frame"><Cover photo={r.photos[0]} index={i} /></div>
          <h3><Link href={`/rooms/${r.slug}`}>{r.name}</Link> <Sample on={r.is_sample} /></h3>
          <p>{r.summary}</p>
          <p className="soft">{r.beds && `${r.beds}. `}Up to {r.max_guests} guests.</p>
          <p>{r.price && "From "}<Price amount={r.price} currency={currency} after="a night" /></p>
        </li>
      ))}
    </ul>
  );
}
export function PackageCards({ packages, currency }: { packages: Package[]; currency: string }) {
  return (
    <ul className="cards">
      {packages.map((p, i) => (
        <li key={p.id}>
          <div className="frame"><Cover photo={p.photos[0]} index={i + 1} /></div>
          <h3><Link href={`/packages/${p.slug}`}>{p.name}</Link> <Sample on={p.is_sample} /></h3>
          <p>{p.summary}</p>
          <p className="soft">{[p.duration, p.category].filter(Boolean).join(", ")}</p>
          <p><Price amount={p.price} currency={currency} after={p.price_note} /></p>
        </li>
      ))}
    </ul>
  );
}
export function PostCards({ posts }: { posts: Post[] }) {
  return (
    <ul className="cards">
      {posts.map((p, i) => (
        <li key={p.id}>
          <div className="frame"><Cover photo={p.photos[0]} index={i + 2} /></div>
          <h3><Link href={`/blog/${p.slug}`}>{p.name}</Link></h3>
          <p>{p.summary}</p>
          <p className="soft">{[p.published_on && showDate(p.published_on), p.category].filter(Boolean).join(", ")}</p>
        </li>
      ))}
    </ul>
  );
}
/** Links that narrow a list. The chosen one is part of the address, so it can be shared. */
export function Filters({ base, options, chosen, label }: { base: string; options: string[]; chosen: string; label: string }) {
  if (options.length < 2) return null;
  return (
    <nav className="filters" aria-label={label}>
      {["", ...options].map((o) => <Link key={o} href={o ? `${base}?category=${encodeURIComponent(o)}` : base} aria-current={o === chosen ? "page" : undefined} scroll={false}>{o || "All"}</Link>)}
    </nav>
  );
}
export const categoriesOf = (items: { category: string }[]) => [...new Set(items.map((i) => i.category).filter(Boolean))];
