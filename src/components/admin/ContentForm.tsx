"use client";
import { useActionState } from "react";
import { saveContent } from "@/app/admin/(in)/actions";
import { Outcome, Submit, type FormState } from "@/components/Form";
import { contentTypes, type ContentType } from "@/lib/fields";
import { Input, SeoFields } from "./Inputs";
export function ContentForm({ type, item, photos }: { type: ContentType; item: Record<string, string>; photos: { id: number; alt: string }[] }) {
  const [state, action] = useActionState<FormState, FormData>(saveContent, {});
  const t = contentTypes[type], v = (k: string) => item[k] ?? "";
  return (
    <form action={action} noValidate>
      <Outcome state={state} />
      <input type="hidden" name="type" value={type} /><input type="hidden" name="id" value={v("id")} />
      <div className="two" key={state.stamp}>
        <div>
          <div className="glass panel">{t.fields.map((f) => <Input key={f.name} field={f} value={v(f.name)} state={state} photos={photos} />)}</div>
          {t.seo.length > 0 && <div className="glass panel"><h2>Search engines</h2><SeoFields path={t.path!} slug={v("slug")} title={v("meta_title")} description={v("meta_description")} autoTitle={v("name") && `${v("name")} | Hotel Danfe`} autoDescription={v("summary")} state={state} /></div>}
        </div>
        <div className="glass panel">{t.side.map((f) => <Input key={f.name} field={f} value={v(f.name)} state={state} />)}<Submit>{v("id") ? "Save" : `Add ${t.one}`}</Submit></div>
      </div>
    </form>
  );
}
