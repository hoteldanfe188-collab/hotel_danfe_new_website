"use client";
import { useActionState } from "react";
import { Field, Outcome, Submit, type FormState } from "@/components/Form";
import type { Room } from "@/lib/hotel";
import { saveRoom } from "../../../actions";
export function RoomForm({ room, position }: { room: Room | null; position: number }) {
  const [state, action] = useActionState<FormState, FormData>(saveRoom, {});
  const was = (k: keyof Room, otherwise: string | number = "") => state.values?.[k] ?? String(room?.[k] ?? otherwise);
  return (
    <form action={action} noValidate>
      <Outcome state={state} />
      <div key={state.stamp}>
        <input type="hidden" name="id" value={room?.id ?? ""} />
        <Field name="name" label="Name" state={state} defaultValue={was("name")} />
        <Field name="summary" label="One-line summary" state={state} defaultValue={was("summary")} hint="Shown in the list of rooms" />
        <Field name="description" label="Description" state={state}>{(p) => <textarea {...p} rows={6} defaultValue={was("description")} />}</Field>
        <Field name="beds" label="Beds" state={state} defaultValue={was("beds")} hint="Such as: 1 double bed" />
        <Field name="features" label="What is in the room" state={state} hint="One thing per line, such as: Private bathroom">{(p) => <textarea {...p} rows={5} defaultValue={was("features")} />}</Field>
        <div className="row">
          <Field name="price" label="Price for one night" state={state} defaultValue={was("price")} inputMode="decimal" hint="Leave empty to show “Price on request”" />
          <Field name="max_guests" label="Most guests in one room" state={state} type="number" defaultValue={was("max_guests", 2)} />
        </div>
        <div className="row">
          <Field name="quantity" label="How many of these rooms" state={state} type="number" defaultValue={was("quantity", 1)} hint="Stops you confirming more than you have" />
          <Field name="position" label="Place in the list" state={state} type="number" defaultValue={was("position", position)} hint="1 comes first" />
        </div>
        <label className="choice"><input type="checkbox" name="is_visible" defaultChecked={state.values ? state.values.is_visible === "on" : room?.is_visible ?? true} /><span>Show on the website</span></label>
      </div>
      <Submit>Save room</Submit>
    </form>
  );
}
