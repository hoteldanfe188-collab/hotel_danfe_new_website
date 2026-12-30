"use client";
import { useActionState } from "react";
import { savePageMeta, saveSettings } from "@/app/admin/(in)/actions";
import { Outcome, Submit, type FormState } from "@/components/Form";
import { settingGroups } from "@/lib/fields";
import { Input, SeoFields } from "./Inputs";
export function SettingsForm({ group, values, lists, photos }: { group: string; values: Record<string, string>; lists: { currencies: string[][]; zones: string[] }; photos: { id: number; alt: string }[] }) {
  const [state, action] = useActionState<FormState, FormData>(saveSettings, {}), g = settingGroups.find((x) => x.id === group)!;
  return (
    <form action={action} noValidate><Outcome state={state} /><input type="hidden" name="group" value={group} />
      <div key={state.errors ? state.stamp : "same"}>{g.fields.map((f) => <Input key={f.name} field={f} value={values[f.name]} state={state.errors ? state : {}} lists={lists} photos={photos} />)}</div><Submit>Save</Submit></form>
  );
}
export function PageMetaForm({ path, title, description, autoTitle, autoDescription }: { path: string; title: string; description: string; autoTitle: string; autoDescription: string }) {
  const [state, action] = useActionState<FormState, FormData>(savePageMeta, {});
  return <form action={action}><Outcome state={state} /><input type="hidden" name="path" value={path} /><SeoFields path={path} title={title} description={description} autoTitle={autoTitle} autoDescription={autoDescription} state={{}} /><Submit>Save</Submit></form>;
}
