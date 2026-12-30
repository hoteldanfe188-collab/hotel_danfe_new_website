import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentForm } from "@/components/admin/ContentForm";
import { AddPhoto, PhotoList } from "@/components/admin/Photos";
import { requireUser } from "@/lib/auth";
import { contentTypes, type ContentType } from "@/lib/fields";
import { db, getPhotos, hotelToday } from "@/lib/hotel";
import { deleteContent } from "../../../actions";
type Props = { params: Promise<{ type: string; id: string }>; searchParams: Promise<{ created?: string }> };
export const metadata: Metadata = { title: "Edit" };
export default async function EditContent({ params, searchParams }: Props) {
  await requireUser();
  const { type, id } = await params, { created } = await searchParams;
  if (!Object.hasOwn(contentTypes, type) || !/^(new|\d{1,9})$/.test(id)) notFound();
  const t = contentTypes[type as ContentType], fresh = id === "new", d = await db();
  const row = fresh ? null : (await d.query(`select * from ${type} where id = $1`, [id])).rows[0];
  if (!fresh && !row) notFound();
  const item: Record<string, string> = row
    ? Object.fromEntries(Object.entries(row).filter(([, v]) => !(v instanceof Date)).map(([k, v]) => [k, v === null ? "" : String(v)]))
    : { is_visible: "true", max_guests: "2", quantity: "1", position: String((await d.query(`select coalesce(max(position), 0) + 1 as n from ${type}`)).rows[0].n), published_on: await hotelToday() };
  const all = await getPhotos(), photos = all.filter((p) => p.place === `${t.place}:${id}`);
  return (
    <>
      <p className="trail"><Link href={`/admin/content/${type}`}>{t.title}</Link></p>
      <div className="head"><h1>{row ? row.name : `Add ${t.one}`}</h1>{row && t.path && row.is_visible && <a className="button plain" href={`${t.path}/${row.slug}`} target="_blank">View on the website</a>}</div>
      {created && <p className="note good">Added. {t.place && "You can add photos below."}</p>}
      {row?.is_sample && <p className="note">These are sample details. Once you save, the “Sample” label disappears from the website.</p>}
      <ContentForm key={id} type={type as ContentType} item={item} photos={all.filter((p) => !p.place.startsWith("brand:")).map(({ id, alt }) => ({ id, alt }))} />
      {row && t.place && <div className="glass panel"><h2>Photos</h2><p className="hint">The first photo is the main picture.</p>{photos.length > 0 && <PhotoList photos={photos} />}<AddPhoto place={`${t.place}:${id}`} /></div>}
      {row && <details className="glass panel danger"><summary>Delete this {t.one}</summary><p>This also deletes its photos and can’t be undone. To take it off the website for now, hide it instead.</p><form action={deleteContent}><input type="hidden" name="type" value={type} /><input type="hidden" name="id" value={id} /><button className="button red">Delete for good</button></form></details>}
    </>
  );
}
