import Link from "next/link";
import { Gallery } from "@/components/Gallery";
import { getPhotos } from "@/lib/hotel";
import { pageMeta } from "@/lib/seo";
export const generateMetadata = () => pageMeta("/gallery");
export default async function GalleryPage() {
  const photos = (await getPhotos()).filter((p) => p.in_gallery);
  return (
    <section className="band">
      <h1>Gallery</h1>
      {photos.length === 0 ? <p>Photos of the hotel are on their way. Until then, <Link href="/contact">ask the hotel</Link> anything you would like to know.</p> : <Gallery photos={photos} />}
    </section>
  );
}
