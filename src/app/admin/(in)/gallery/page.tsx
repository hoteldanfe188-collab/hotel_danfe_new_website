import type { Metadata } from "next";
import Link from "next/link";
import { AddPhoto, PhotoList } from "@/components/admin/Photos";
import { requireUser } from "@/lib/auth";
import { photoCategories } from "@/lib/fields";
import { getPhotos } from "@/lib/hotel";
export const metadata: Metadata = { title: "Gallery" };
export default async function AdminGallery({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requireUser();
  const { show = "" } = await searchParams, all = (await getPhotos()).filter((p) => !p.place.startsWith("brand:"));
  const photos = all.filter((p) => !show || (show === "hidden" ? !p.in_gallery : p.category === show));
  return (
    <>
      <div className="head"><h1>Gallery</h1></div>
      <nav className="tabs" aria-label="Photo category">{[["", "All"], ...photoCategories.map((c) => [c, c]), ["hidden", "Not in the gallery"]].map(([k, n]) => <Link key={k} href={k ? `/admin/gallery?show=${k}` : "/admin/gallery"} aria-current={k === show ? "page" : undefined}>{n}</Link>)}</nav>
      <div className="two">
        <div className="glass panel">{photos.length ? <PhotoList photos={photos} /> : <p>No photos here yet. Use only photos you took or have permission to use.</p>}</div>
        <div className="glass panel"><AddPhoto place="" /></div>
      </div>
    </>
  );
}
