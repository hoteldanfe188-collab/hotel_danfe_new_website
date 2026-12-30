"use client";
import { useActionState, useState } from "react";
import { addPhoto, deletePhoto, photoFirst, savePhoto } from "@/app/admin/(in)/actions";
import { Outcome, Submit, type FormState } from "@/components/Form";
import { photoCategories } from "@/lib/fields";
import type { Photo } from "@/lib/hotel";

/** Phone photos are often 5 to 10 MB. They are shrunk here, which also removes the location stored in them. */
async function draw(image: ImageBitmap, w: number, h: number, type: "image/jpeg" | "image/png", quality: number) {
  const c = document.createElement("canvas"), pen = c.getContext("2d")!;
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  if (type === "image/jpeg") { pen.fillStyle = "#fff"; pen.fillRect(0, 0, c.width, c.height); }
  // Fill the frame and cut off what does not fit, so nothing is stretched.
  const k = Math.max(c.width / image.width, c.height / image.height), iw = image.width * k, ih = image.height * k;
  pen.drawImage(image, (c.width - iw) / 2, (c.height - ih) / 2, iw, ih);
  const blob = await new Promise<Blob | null>((done) => c.toBlob(done, type, quality));
  if (!blob) throw new Error("not converted");
  return { file: new File([blob], type === "image/png" ? "photo.png" : "photo.jpg", { type }), w: c.width, h: c.height };
}
async function upload(previous: FormState, form: FormData): Promise<FormState> {
  const file = form.get("photo"), place = String(form.get("place"));
  if (!(file instanceof File) || !file.size) return { stamp: Date.now(), problem: "Choose a photo first." };
  try {
    const image = await createImageBitmap(file, { imageOrientation: "from-image" });
    const fit = (max: number) => Math.min(1, max / Math.max(image.width, image.height));
    const big = place === "brand:favicon" ? await draw(image, 256, 256, "image/png", 1) : place === "brand:logo" ? await draw(image, image.width * fit(320), image.height * fit(320), "image/png", 1)
      : place === "brand:share" ? await draw(image, 1200, 630, "image/jpeg", 0.85) : await draw(image, image.width * fit(1600), image.height * fit(1600), "image/jpeg", 0.82);
    form.set("photo", big.file); form.set("width", String(big.w)); form.set("height", String(big.h));
    if (!place.startsWith("brand:")) form.set("small", (await draw(image, image.width * fit(640), image.height * fit(640), "image/jpeg", 0.78)).file);
  } catch { return { stamp: Date.now(), problem: "This file could not be opened as a photo. Use a JPG or PNG file." }; }
  return addPhoto(previous, form);
}
function Details({ photo }: { photo?: Photo }) {
  const [alt, setAlt] = useState(photo?.alt ?? ""), key = photo?.id ?? "new";
  return (
    <>
      <div className="field"><label htmlFor={`alt-${key}`}>Image alt text</label><p className="hint">Say what the photo shows, such as “Twin room with a window facing the hills”. Search engines and blind visitors rely on it</p><input id={`alt-${key}`} name="alt" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={200} required /></div>
      <div className="field"><label htmlFor={`caption-${key}`}>Caption <span className="soft">(optional)</span></label><input id={`caption-${key}`} name="caption" defaultValue={photo?.caption} maxLength={300} /></div>
      <div className="field"><label htmlFor={`category-${key}`}>Gallery category</label><select id={`category-${key}`} name="category" defaultValue={photo?.category}><option value="">None</option>{photoCategories.map((c) => <option key={c}>{c}</option>)}</select></div>
      <label className="check"><input type="checkbox" name="in_gallery" defaultChecked={photo?.in_gallery ?? true} />Show in the gallery</label>
    </>
  );
}
export function AddPhoto({ place, label = "Add a photo" }: { place: string; label?: string }) {
  const [state, action] = useActionState<FormState, FormData>(upload, {}), brand = place.startsWith("brand:"), id = `photo-${place || "gallery"}`;
  return (
    <form action={action} className="adder">
      <Outcome state={state} /><input type="hidden" name="place" value={place} />
      <div key={state.done ? state.stamp : "same"}><div className="field"><label htmlFor={id}>{label}</label><input id={id} name="photo" type="file" accept="image/*" required /></div>{!brand && <Details />}</div>
      <Submit className="button plain">{brand ? "Save picture" : "Add photo"}</Submit>
    </form>
  );
}
function One({ photo, first }: { photo: Photo; first: boolean }) {
  const [state, action] = useActionState<FormState, FormData>(savePhoto, {});
  return (
    <li>
      <img src={`/photos/${photo.id}?size=small`} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" />
      <p>{photo.alt || <span className="error">No alt text</span>}{photo.category && <small>{photo.category}</small>}</p>
      <details><summary>Edit</summary>
        <form action={action}><Outcome state={state} /><input type="hidden" name="id" value={photo.id} /><Details photo={photo} /><Submit>Save</Submit></form>
        {!first && <form action={photoFirst}><input type="hidden" name="id" value={photo.id} /><button className="button plain">Make first</button></form>}
        <details><summary>Delete</summary><form action={deletePhoto}><input type="hidden" name="id" value={photo.id} /><button className="button red">Yes, delete this photo</button></form></details>
      </details>
    </li>
  );
}
export function PhotoList({ photos }: { photos: Photo[] }) {
  return <ul className="photos">{photos.map((p, i) => <One key={p.id} photo={p} first={i === 0} />)}</ul>;
}
