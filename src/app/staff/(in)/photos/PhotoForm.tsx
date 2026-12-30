"use client";
import { useActionState } from "react";
import { Field, Outcome, Submit, type FormState } from "@/components/Form";
import { addPhoto } from "../../actions";

/** Phone photos are often 5 to 10 MB. Shrink them here so that pages load quickly. This also drops the location stored in them. */
async function shrink(file: File): Promise<File> {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.82));
  if (!blob) throw new Error("The photo could not be converted.");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}
async function upload(previous: FormState, form: FormData): Promise<FormState> {
  const file = form.get("photo");
  if (file instanceof File && file.size) {
    try { form.set("photo", await shrink(file)); }
    catch { return { stamp: Date.now(), problem: "This file could not be opened as a photo. Use a JPG or PNG file." }; }
  }
  return addPhoto(previous, form);
}
export function PhotoForm({ rooms }: { rooms: { id: number; name: string }[] }) {
  const [state, action] = useActionState<FormState, FormData>(upload, {});
  return (
    <form action={action}>
      <Outcome state={state} />
      <Field name="photo" label="Photo" type="file" accept="image/*" required />
      <Field name="alt" label="What does it show?" required maxLength={200} hint="A few words, also read aloud to blind visitors" />
      <Field name="room_id" label="Belongs to">{(p) => <select {...p}><option value="">The hotel</option>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>}</Field>
      <Submit>Add photo</Submit>
    </form>
  );
}
