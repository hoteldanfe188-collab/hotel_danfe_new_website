"use client";
import { useActionState } from "react";
import { addUser, saveAccount, userLink } from "@/app/admin/(in)/actions";
import { Field, Outcome, Submit, type FormState } from "@/components/Form";
type LinkState = FormState & { link?: string };
const Copy = ({ link }: { link?: string }) => link ? <div className="copy"><input readOnly value={link} aria-label="Link to send" onFocus={(e) => e.target.select()} /><button type="button" className="button plain" onClick={() => navigator.clipboard.writeText(link)}>Copy</button></div> : null;
export function AddUserForm() {
  const [state, action] = useActionState<LinkState, FormData>(addUser, {});
  return <form action={action} noValidate><Outcome state={state} /><Copy link={state.link} /><div key={state.stamp}><Field name="name" label="Name" state={state} /><Field name="email" label="Email" type="email" state={state} /><Field name="role" label="Role">{(p) => <select {...p} defaultValue={state.values?.role}><option value="staff">Staff: queries, rooms, packages, blogs, gallery, SEO</option><option value="owner">Owner: everything, with site content and team</option></select>}</Field></div><Submit>Add person</Submit></form>;
}
export function LinkForm({ id }: { id: number }) {
  const [state, action] = useActionState<LinkState, FormData>(userLink, {});
  return <form action={action}><Outcome state={state} /><Copy link={state.link} /><input type="hidden" name="id" value={id} /><Submit className="button plain">Make a password link</Submit></form>;
}
export function AccountForm({ name }: { name: string }) {
  const [state, action] = useActionState<FormState, FormData>(saveAccount, {});
  return <form action={action} noValidate><Outcome state={state} /><Field name="name" label="Name" defaultValue={name} state={state} /><Field name="current" label="Current password" type="password" autoComplete="current-password" state={state} hint="Only needed to change your password" /><Field name="next" label="New password" type="password" autoComplete="new-password" state={state} hint="At least 12 characters" /><Submit>Save</Submit></form>;
}
