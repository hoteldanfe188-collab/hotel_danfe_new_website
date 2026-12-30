"use client";
import { useRef, useState } from "react";
import type { FormState } from "@/components/Form";
import type { FieldDef } from "@/lib/fields";
import { RichText } from "@/components/RichText";

export function Counter({ value, from, to }: { value: string; from: number; to: number }) {
  const n = value.length;
  return <small className={n && (n < from || n > to) ? "counter off" : "counter"}>{n} characters. Aim for {from} to {to}{n > to ? ". Google may cut this off" : ""}</small>;
}
/** One form field, drawn from its description in fields.ts. */
export function Input({ field: f, value, state, lists, photos }: { field: FieldDef; value: string; state: FormState; lists?: { currencies: string[][]; zones: string[] }; photos?: { id: number; alt: string }[] }) {
  const error = state.errors?.[f.name], start = state.values ? state.values[f.name] ?? "" : value;
  const p = { id: f.name, name: f.name, "aria-invalid": error ? (true as const) : undefined, "aria-describedby": [f.hint && `${f.name}-hint`, error && `${f.name}-error`].filter(Boolean).join(" ") || undefined };
  if (f.type === "check") return <label className="check"><input type="checkbox" name={f.name} defaultChecked={start === "on" || start === "true" || start === "yes"} />{f.label}</label>;
  const control = () => {
    switch (f.type) {
      case "rich": return <Editor {...p} start={start} photos={photos ?? []} />;
      case "long": case "lines": return <textarea {...p} rows={f.type === "lines" ? 5 : 3} defaultValue={start} />;
      case "currency": return <select {...p} defaultValue={start}><option value="">Not chosen</option>{lists?.currencies.map(([c, n]) => <option key={c} value={c}>{`${c}, ${n}`}</option>)}</select>;
      case "zone": return <select {...p} defaultValue={start}>{lists?.zones.map((z) => <option key={z}>{z}</option>)}</select>;
      default: return <><input {...p} defaultValue={start} type={{ number: "number", date: "date", email: "email", url: "url" }[f.type as string] ?? "text"} inputMode={f.type === "price" ? "decimal" : undefined} list={f.suggest && `${f.name}-list`} />{f.suggest && <datalist id={`${f.name}-list`}>{f.suggest.map((s) => <option key={s} value={s} />)}</datalist>}</>;
    }
  };
  return (
    <div className="field"><label htmlFor={f.name}>{f.label}</label>{f.hint && <p className="hint" id={`${f.name}-hint`}>{f.hint}</p>}{control()}{error && <p className="error" id={`${f.name}-error`}>{error}</p>}</div>
  );
}

function Editor({ start, photos, ...p }: { start: string; photos: { id: number; alt: string }[]; id: string; name: string }) {
  const [value, setValue] = useState(start), [preview, setPreview] = useState(false), box = useRef<HTMLTextAreaElement>(null);
  const wrap = (before: string, after: string, sample: string, line?: boolean) => {
    const t = box.current!, a = t.selectionStart, b = t.selectionEnd, picked = value.slice(a, b) || sample;
    const lead = line && a > 0 && value[a - 1] !== "\n" ? "\n\n" : "";
    setValue(value.slice(0, a) + lead + before + (line && before === "- " ? picked.replace(/\n/g, "\n- ") : picked) + after + value.slice(b));
    requestAnimationFrame(() => { t.focus(); t.setSelectionRange(a + lead.length + before.length, a + lead.length + before.length + picked.length); });
  };
  return (
    <div className="editor">
      <div className="tools" role="toolbar" aria-label="Text tools">
        <button type="button" onClick={() => wrap("## ", "\n", "Heading", true)}>Heading</button>
        <button type="button" onClick={() => wrap("**", "**", "bold text")}>Bold</button>
        <button type="button" onClick={() => wrap("- ", "", "List item", true)}>List</button>
        <button type="button" onClick={() => wrap("[", "](https://)", "link text")}>Link</button>
        {photos.length > 0 && <select aria-label="Insert a photo" value="" onChange={(e) => { const x = photos.find((i) => String(i.id) === e.target.value); if (x) wrap(`\n\n![${x.alt}](/photos/${x.id})\n\n`, "", " "); }}><option value="">Insert photo</option>{photos.map((x) => <option key={x.id} value={x.id}>{x.alt}</option>)}</select>}
        <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)}>Preview</button>
      </div>
      {preview && <div className="previewed"><RichText text={value || "Nothing written yet."} /></div>}
      <textarea ref={box} {...p} hidden={preview} rows={14} value={value} onChange={(e) => setValue(e.target.value)} />
    </div>
  );
}

/** Meta title and description, with a picture of how the page may look in Google. */
export function SeoFields({ title, description, slug, path, autoTitle, autoDescription, state }: {
  title: string; description: string; slug?: string; path: string; autoTitle: string; autoDescription: string; state: FormState;
}) {
  const [t, setT] = useState(state.values?.meta_title ?? title), [d, setD] = useState(state.values?.meta_description ?? description), [s, setS] = useState(state.values?.slug ?? slug ?? "");
  const e = state.errors ?? {};
  return (
    <>
      <div className="google"><span>{path === "/" ? "Landing page" : path}{slug !== undefined && `/${s || "made-from-the-name"}`}</span><strong>{t || autoTitle || "Page title"}</strong><p>{d || autoDescription || "The description appears here."}</p></div>
      {slug !== undefined && <div className="field"><label htmlFor="slug">Web address</label><p className="hint">The last part of the page address. Leave empty to make it from the name. Old addresses keep working</p><input id="slug" name="slug" value={s} onChange={(x) => setS(x.target.value)} />{e.slug && <p className="error">{e.slug}</p>}</div>}
      <div className="field"><label htmlFor="meta_title">Meta title</label><input id="meta_title" name="meta_title" value={t} onChange={(x) => setT(x.target.value)} placeholder={autoTitle} />{e.meta_title && <p className="error">{e.meta_title}</p>}<Counter value={t} from={30} to={60} /></div>
      <div className="field"><label htmlFor="meta_description">Meta description</label><textarea id="meta_description" name="meta_description" rows={3} value={d} onChange={(x) => setD(x.target.value)} placeholder={autoDescription} />{e.meta_description && <p className="error">{e.meta_description}</p>}<Counter value={d} from={70} to={160} /></div>
    </>
  );
}
