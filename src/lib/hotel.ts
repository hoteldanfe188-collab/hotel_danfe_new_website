import { connection } from "next/server";
import { cache } from "react";
import { getDb } from "./db";
import { todayIn } from "./dates";
import { settingFields } from "./fields";

export type Settings = Record<string, string>;
export type Photo = { id: number; place: string; alt: string; caption: string; category: string; in_gallery: boolean; width: number; height: number; position: number };
type Page = { id: number; slug: string; name: string; summary: string; description: string; meta_title: string; meta_description: string; is_sample: boolean; is_visible: boolean; position: number; updated_at: Date; photos: Photo[] };
export type Room = Page & { beds: string; features: string; max_guests: number; quantity: number; price: string | null };
export type Package = Page & { category: string; duration: string; price: string | null; price_note: string; inclusions: string; exclusions: string; terms: string; is_featured: boolean };
export type Post = Page & { category: string; author: string; published_on: string };
export type Faq = { id: number; name: string; category: string; description: string };
export type Review = { id: number; name: string; source: string; description: string };

// "connection()" makes every page read fresh data per visit, not once at build time.
export async function db() {
  await connection();
  return getDb();
}
export const getSettings = cache(async (): Promise<Settings> => {
  const { rows } = await (await db()).query("select key, value from settings");
  const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return Object.fromEntries(settingFields.map((f) => [f.name, saved[f.name] ?? ""]));
});
export const hotelToday = async () => todayIn((await getSettings()).timezone || "UTC");

export const getPhotos = cache(async (): Promise<Photo[]> =>
  (await (await db()).query<Photo>("select id, place, alt, caption, category, in_gallery, width, height, position from photos order by position, id")).rows);
export const photosOf = async (place: string) => (await getPhotos()).filter((p) => p.place === place);

async function pages<T extends Page>(table: string, place: string, order: string, where = "is_visible", params: unknown[] = []): Promise<T[]> {
  const [{ rows }, photos] = await Promise.all([
    (await db()).query(`select * from ${table} where ${where} order by ${order}`, params), getPhotos(),
  ]);
  return rows.map((r) => ({ ...r, photos: photos.filter((p) => p.place === `${place}:${r.id}`) })) as T[];
}
export const getRooms = cache(() => pages<Room>("rooms", "room", "position, id"));
export const getPackages = cache(() => pages<Package>("packages", "package", "position, id"));
export const getPosts = cache(async () =>
  pages<Post>("posts", "post", "published_on desc, id desc", "is_visible and published_on <= $1", [await hotelToday()]));
export const getFaqs = cache(async () => (await (await db()).query<Faq>("select id, name, category, description from faqs where is_visible order by position, id")).rows);
export const getReviews = cache(async () => (await (await db()).query<Review>("select id, name, source, description from reviews where is_visible order by position, id")).rows);

export async function movedTo(path: string): Promise<string | null> {
  const { rows } = await (await db()).query("select new_path from redirects where old_path = $1", [path]);
  return rows[0]?.new_path ?? null;
}

const dummy = (key: string, v: string) => /\bsample\b/i.test(v) || (key === "phone" && /000 000/.test(v)) || (key === "email" && /@example\./.test(v));
/** Everything on the site that is still made up. While there is any, the site shows a preview bar and stays out of search engines. */
export const getLeftovers = cache(async (): Promise<{ label: string; href: string }[]> => {
  const [s, rooms, packages, posts] = await Promise.all([getSettings(), getRooms(), getPackages(), getPosts()]);
  const { settingGroups } = await import("./fields");
  return [
    ...settingGroups.flatMap((g) => g.fields.filter((f) => dummy(f.name, s[f.name])).map((f) => ({ label: f.label, href: `/admin/site?tab=${g.id}` }))),
    ...rooms.filter((r) => r.is_sample).map((r) => ({ label: `Room: ${r.name}`, href: `/admin/content/rooms/${r.id}` })),
    ...packages.filter((p) => p.is_sample).map((p) => ({ label: `Package: ${p.name}`, href: `/admin/content/packages/${p.id}` })),
    ...posts.filter((p) => p.is_sample).map((p) => ({ label: `Blog: ${p.name}`, href: `/admin/content/posts/${p.id}` })),
  ];
});
export const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);
export const pairs = (s: string) => lines(s).map((l) => { const [title, ...rest] = l.split("|"); return { title: title.trim(), text: rest.join("|").trim() }; });
