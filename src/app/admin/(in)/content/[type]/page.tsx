import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { contentTypes, type ContentType } from "@/lib/fields";
import { db, getPhotos, getSettings } from "@/lib/hotel";
import { money } from "@/lib/money";
import { toggleContent } from "../../actions";
type Props = { params: Promise<{ type: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: contentTypes[(await params).type as ContentType]?.title }; }
export default async function ContentList({ params }: Props) {
  await requireUser();
  const { type } = await params;
  if (!Object.hasOwn(contentTypes, type)) notFound();
  const t = contentTypes[type as ContentType], [photos, s] = await Promise.all([getPhotos(), getSettings()]);
  const { rows } = await (await db()).query(`select * from ${type} order by ${type === "posts" ? "published_on desc, id desc" : "position, id"}`);
  return (
    <>
      <div className="head"><h1>{t.title}</h1><Link className="button" href={`/admin/content/${type}/new`}>Add {t.one}</Link></div>
      <div className="glass panel flat">{rows.length === 0 ? <p className="pad">{t.empty}</p> : (
        <ul className="items">{rows.map((r) => {
          const photo = photos.find((p) => p.place === `${t.place}:${r.id}`);
          return (
            <li key={r.id}>
              {t.place && (photo ? <img src={`/photos/${photo.id}?size=small`} alt="" /> : <span className="nophoto">No photo</span>)}
              <div><Link href={`/admin/content/${type}/${r.id}`}>{r.name}</Link><small>{[r.category, r.price && (money(r.price, s.currency) ?? r.price), r.published_on, r.source].filter(Boolean).join(", ")}</small></div>
              <div className="marks">{r.is_sample && <span className="status">Sample</span>}{t.path && !r.meta_description && <span className="status">No meta description</span>}{!r.is_visible && <span className="status closed">Hidden</span>}</div>
              <form action={toggleContent}><input type="hidden" name="type" value={type} /><input type="hidden" name="id" value={r.id} /><button className="button plain" aria-label={`${r.is_visible ? "Hide" : "Show"} ${r.name}`}>{r.is_visible ? "Hide" : "Show"}</button></form>
            </li>);
        })}</ul>)}
      </div>
    </>
  );
}
