import type { Metadata } from "next";
import Link from "next/link";
import { PageMetaForm } from "@/components/admin/SettingsForm";
import { requireUser } from "@/lib/auth";
import { getLeftovers } from "@/lib/hotel";
import { seoGaps } from "@/lib/seoGaps";
export const metadata: Metadata = { title: "SEO" };
const type = { room: "rooms", package: "packages", post: "posts" } as Record<string, string>, kind = { room: "Room", package: "Package", post: "Blog" } as Record<string, string>;
export default async function Seo({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireUser();
  const [g, left, { page }] = await Promise.all([seoGaps(), getLeftovers(), searchParams]), chosen = page && Object.hasOwn(g.pages, page) ? page : "/", m = g.meta.get(chosen);
  return (
    <>
      <div className="head"><h1>SEO</h1><a className="button plain" href="/sitemap.xml" target="_blank">Open the sitemap</a></div>
      {left.length > 0 && <p className="note">Search engines are asked not to list the website yet, because {left.length} sample details remain. The first is <Link href={left[0].href}>{left[0].label}</Link>.</p>}
      <div className="two even">
        <div className="glass panel"><h2>Main pages</h2><nav className="tabs wrap" aria-label="Page">{Object.entries(g.pages).map(([p, x]) => <Link key={p} href={`/admin/seo?page=${encodeURIComponent(p)}`} aria-current={p === chosen ? "page" : undefined} scroll={false}>{x.name}</Link>)}</nav>
          <PageMetaForm key={chosen} path={chosen} title={m?.title ?? ""} description={m?.description ?? ""} autoTitle={g.pages[chosen].title} autoDescription={g.pages[chosen].description} /></div>
        <div className="glass panel"><h2>Rooms, packages and blogs</h2><ul className="items plainlist">{g.items.map((r) => <li key={`${r.t}${r.id}`}><div><Link href={`/admin/content/${type[r.t]}/${r.id}`}>{r.name}</Link><small>{kind[r.t]}</small></div><div className="marks">{!r.meta_title && <span className="status">No title</span>}{!r.meta_description && <span className="status">No description</span>}{r.meta_title && r.meta_description && <span className="status confirmed">Complete</span>}</div></li>)}</ul></div>
      </div>
    </>
  );
}
