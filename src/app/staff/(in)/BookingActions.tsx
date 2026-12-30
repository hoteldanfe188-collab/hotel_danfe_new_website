"use client";
import { useActionState } from "react";
import { Outcome, Submit, type FormState } from "@/components/Form";
import type { Status } from "@/lib/booking";
import { updateBooking } from "../actions";
const next: Record<Status, [Status, string][]> = {
  new: [["confirmed", "Confirm"], ["declined", "Decline"]],
  confirmed: [["cancelled", "Cancel booking"], ["new", "Move back to new"]],
  declined: [["new", "Move back to new"]],
  cancelled: [["new", "Move back to new"]],
};
export function BookingActions({ id, status, note }: { id: number; status: Status; note: string }) {
  const [state, action] = useActionState<FormState, FormData>(updateBooking, {});
  return (
    <div>
      <Outcome state={state} />
      <form action={action}>
        <input type="hidden" name="id" value={id} />
        <div className="buttons">
          {next[status].map(([s, name], i) => <Submit key={s} name="status" value={s} className={status === "new" && i === 0 ? "button" : "button plain"}>{name}</Submit>)}
        </div>
      </form>
      <form action={action} key={note}>
        <input type="hidden" name="id" value={id} />
        <label className="label" htmlFor={`note-${id}`}>Private note</label>
        <textarea id={`note-${id}`} name="staff_note" rows={2} defaultValue={note} maxLength={2000} />
        <Submit name="status" value="note" className="link">Save note</Submit>
      </form>
    </div>
  );
}
