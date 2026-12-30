"use client";
import { useActionState } from "react";
import { addNote, setQueryStatus } from "@/app/admin/(in)/actions";
import { Outcome, Submit, type FormState } from "@/components/Form";
import { statuses, type Status } from "@/lib/queries";
export function StatusForm({ id, status }: { id: number; status: Status }) {
  const [state, action] = useActionState<FormState, FormData>(setQueryStatus, {});
  return (
    <form action={action}><Outcome state={state} /><input type="hidden" name="id" value={id} />
      <div className="segments">{Object.entries(statuses).map(([k, v]) => <button key={k} name="status" value={k} aria-pressed={k === status}>{v}</button>)}</div></form>
  );
}
export function NoteForm({ id }: { id: number }) {
  const [state, action] = useActionState<FormState, FormData>(addNote, {});
  return <form action={action}><Outcome state={state} /><input type="hidden" name="id" value={id} /><label className="sr" htmlFor="body">New note</label><textarea id="body" name="body" rows={3} placeholder="Only staff can see notes" /><Submit className="button plain">Add note</Submit></form>;
}
