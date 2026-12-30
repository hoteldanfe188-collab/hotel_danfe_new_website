import type { Metadata } from "next";
import Link from "next/link";
import { getPhotos } from "@/lib/hotel";
export const metadata: Metadata = { title: "Gallery", description: "Photos of Hotel Danfe." };
export default async function Gallery() {
  const photos = await getPhotos();
  return (
    <section className="band">
      <h1>Gallery</h1>
      {photos.length === 0 ? <p>Photos of the hotel are on their way. Until then, <Link href="/contact">ask us</Link> anything you would like to know.</p> : (
        <ul className="gallery">
          {photos.map((p) => <li key={p.id}><a href={`/photos/${p.id}`}><img src={`/photos/${p.id}`} alt={p.alt} loading="lazy" /></a><p>{p.alt}</p></li>)}
        </ul>
      )}
    </section>
  );
}
