import { cache } from "react";
import { sitePages } from "./fields";
import { db, getPhotos } from "./hotel";
/** What is still missing for search engines. Fixed pages have built-in titles, so only rooms, packages and posts count. */
export const seoGaps = cache(async () => {
  const d = await db(), photos = await getPhotos();
  const { rows } = await d.query(`select 'room' as t, id, name, slug, meta_title, meta_description from rooms where is_visible
    union all select 'package', id, name, slug, meta_title, meta_description from packages where is_visible
    union all select 'post', id, name, slug, meta_title, meta_description from posts where is_visible`);
  const meta = new Map((await d.query("select path, title, description from page_meta")).rows.map((r) => [r.path, r]));
  return {
    items: rows, meta, pages: sitePages, photos: photos.filter((p) => !p.place.startsWith("brand:")).length,
    titles: rows.filter((r) => !r.meta_title).length, descriptions: rows.filter((r) => !r.meta_description).length,
    alts: photos.filter((p) => !p.alt && !p.place.startsWith("brand:")).length, bare: rows.filter((r) => !photos.some((p) => p.place === `${r.t}:${r.id}`)).length,
  };
});
