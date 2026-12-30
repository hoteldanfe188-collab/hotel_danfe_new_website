"use client";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/hotel";
import { Picture } from "./Picture";
export function Gallery({ photos, filters = true }: { photos: Photo[]; filters?: boolean }) {
  const [category, setCategory] = useState(""), [open, setOpen] = useState(-1);
  const box = useRef<HTMLDialogElement>(null);
  const categories = [...new Set(photos.map((p) => p.category).filter(Boolean))];
  const shown = photos.filter((p) => !category || p.category === category), photo = shown[open];
  const move = (by: number) => setOpen((i) => (i + by + shown.length) % shown.length);
  useEffect(() => { if (open >= 0 && !box.current?.open) box.current?.showModal(); }, [open]);
  return (
    <>
      {filters && categories.length > 1 && (
        <div className="filters" role="group" aria-label="Photo category">
          {["", ...categories].map((c) => <button key={c} aria-pressed={c === category} onClick={() => setCategory(c)}>{c || "All"}</button>)}
        </div>
      )}
      <ul className="gallery">
        {shown.map((p, i) => <li key={p.id}><button onClick={() => setOpen(i)}><Picture photo={p} sizes="(max-width: 700px) 50vw, 400px" /><span className="sr">Open full screen</span></button></li>)}
      </ul>
      <dialog ref={box} className="viewer" aria-label="Photo viewer" onClose={() => setOpen(-1)} onClick={(e) => { if (e.target === box.current) box.current?.close(); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}>
        {photo && (
          <>
            <img src={`/photos/${photo.id}`} alt={photo.alt} width={photo.width} height={photo.height} />
            <div className="viewer-bar">
              <p>{photo.caption || photo.alt}</p>
              <span>{open + 1} of {shown.length}</span>
              {shown.length > 1 && <><button onClick={() => move(-1)}>Previous</button><button onClick={() => move(1)}>Next</button></>}
              <button autoFocus onClick={() => box.current?.close()}>Close</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
