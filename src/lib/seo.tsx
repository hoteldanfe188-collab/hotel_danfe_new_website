import type { Metadata } from "next";
import { sitePages } from "./fields";
import { db, getSettings, photosOf } from "./hotel";

export const siteUrl = () => (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");

async function build(path: string, title: string, description: string, image?: string, article?: { publishedTime?: string; modifiedTime?: string }): Promise<Metadata> {
  const share = image ?? ((await photosOf("brand:share"))[0] ? `/photos/${(await photosOf("brand:share"))[0].id}` : "/danfe/share.jpg");
  return {
    title: { absolute: title }, description, alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: "Hotel Danfe", locale: "en", images: [share], ...(article ? { type: "article", ...article } : { type: "website" }) },
    twitter: { card: "summary_large_image", title, description, images: [share] },
  };
}
/** Search title and description of a fixed page. The admin panel can change both. */
export async function pageMeta(path: string): Promise<Metadata> {
  const { rows } = await (await db()).query("select title, description from page_meta where path = $1", [path]);
  return build(path, rows[0]?.title || sitePages[path].title, rows[0]?.description || sitePages[path].description);
}
/** The same for a room, a package or a blog post. */
export async function itemMeta(base: string, item: { slug: string; name: string; summary: string; meta_title: string; meta_description: string; photos: { id: number }[]; published_on?: string; updated_at: Date }) {
  return build(`${base}/${item.slug}`, item.meta_title || `${item.name} | Hotel Danfe`, item.meta_description || item.summary,
    item.photos[0] && `/photos/${item.photos[0].id}`,
    item.published_on ? { publishedTime: item.published_on, modifiedTime: item.updated_at.toISOString() } : undefined);
}

/** Facts for search engines and AI assistants. Only pass facts that are also visible on the page. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}
export const breadcrumbs = (trail: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: siteUrl() + path })),
});
export async function hotelFacts() {
  const s = await getSettings();
  const filled = (v: string) => (v && !/sample|000 000|@example\./i.test(v) ? v : undefined);
  const social = [s.facebook, s.instagram, s.tiktok, s.google_business].filter(Boolean);
  return {
    "@type": "Hotel", "@id": `${siteUrl()}/#hotel`, name: "Hotel Danfe", url: siteUrl(), description: s.hero_text,
    image: `${siteUrl()}/danfe/share.jpg`,
    address: { "@type": "PostalAddress", streetAddress: s.address.split("\n")[0], addressRegion: "Sudurpashchim Province", addressCountry: "NP" },
    telephone: filled(s.phone), email: filled(s.email), checkinTime: filled(s.check_in_time), checkoutTime: filled(s.check_out_time),
    sameAs: social.length ? social : undefined,
  };
}
