import type { Photo } from "@/lib/hotel";

/** An uploaded photo. Phones get the small copy, and the size is known up front so the page does not jump. */
export function Picture({ photo, sizes = "(max-width: 700px) 100vw, 640px", first, className }: { photo: Photo; sizes?: string; first?: boolean; className?: string }) {
  const small = Math.round(photo.width * Math.min(1, 640 / Math.max(photo.width, photo.height)));
  return (
    <img className={className} src={`/photos/${photo.id}`} srcSet={`/photos/${photo.id}?size=small ${small}w, /photos/${photo.id} ${photo.width}w`} sizes={sizes}
      width={photo.width} height={photo.height} alt={photo.alt} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async" />
  );
}

const grounds = ["#0f7470", "#2f4797", "#b8431a"];
/** Stands in for a photo that has not been uploaded yet: feathers from the danfe picture on a plain colour. */
export function Cover({ photo, index = 0, first, className = "" }: { photo?: Photo; index?: number; first?: boolean; className?: string }) {
  if (photo) return <Picture photo={photo} first={first} className={`cover ${className}`} />;
  const part = index % 3;
  return (
    <span className={`cover empty ${["", "back", "tail"][part]} ${className}`} style={{ background: grounds[part] }} aria-hidden="true">
      {part === 0 ? <img src="/danfe/wing.webp" alt="" width={800} height={437} loading="lazy" /> : <img src="/danfe/body.webp" alt="" width={800} height={1100} loading="lazy" />}
    </span>
  );
}
