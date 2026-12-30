"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { sendEnquiry, type EnquiryState } from "@/app/(site)/actions";
import { addDays, isDate } from "@/lib/dates";
import { Field, Outcome, Submit, Trap } from "./Form";

export type Choice = { value: string; name: string };
/** The one form behind the Contact, Rooms and Packages pages. */
export function EnquiryForm({ kind, today, rooms, packages, chosen = "" }: {
  kind: "room" | "package" | "contact"; today: string; rooms: Choice[]; packages: Choice[]; chosen?: string;
}) {
  const [state, action] = useActionState<EnquiryState, FormData>(sendEnquiry, {});
  const [checkIn, setCheckIn] = useState("");
  const [opened] = useState(() => Date.now());
  if (state.reference) return (
    <div className="panel">
      <Outcome state={{ stamp: state.stamp, done: "Thank you. Your enquiry has reached the hotel." }} />
      <p>Your reference is <strong>{state.reference}</strong>. The hotel will reply by phone or email. Nothing is booked until the hotel confirms it with you.</p>
    </div>
  );
  const optional = kind === "contact";
  const kept = state.values ?? {};
  return (
    <form action={action} noValidate className="enquiry" id="enquiry">
      <Outcome state={state} />
      <div key={state.stamp}>
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="opened" value={opened} suppressHydrationWarning />
        <Field name="item" label={optional ? "What is it about?" : "Room or package"} state={state}>{(p) => (
          <select {...p} defaultValue={kept.item ?? chosen}>
            {optional && <option value="">A general question</option>}
            {rooms.length > 0 && <optgroup label="Rooms">{rooms.map((r) => <option key={r.value} value={r.value}>{r.name}</option>)}</optgroup>}
            {packages.length > 0 && <optgroup label="Packages">{packages.map((r) => <option key={r.value} value={r.value}>{r.name}</option>)}</optgroup>}
          </select>)}</Field>
        <div className="row">
          <Field name="checkIn" label="Check-in" optional={optional} state={state}>{(p) => <input {...p} type="date" min={today} defaultValue={kept.checkIn} onChange={(e) => setCheckIn(e.target.value)} />}</Field>
          <Field name="checkOut" label="Check-out" optional={optional} state={state} type="date" min={addDays(isDate(checkIn) ? checkIn : today, 1)} />
        </div>
        <Field name="guests" label="Guests" optional={optional} state={state} type="number" min="1" max="999" defaultValue={optional ? "" : "2"} />
        <Field name="name" label="Name" state={state} autoComplete="name" />
        <div className="row">
          <Field name="phone" label="Phone" state={state} type="tel" autoComplete="tel" />
          <Field name="email" label="Email" state={state} type="email" autoComplete="email" />
        </div>
        <Field name="message" label="Message" optional={!optional} state={state}>{(p) => <textarea {...p} rows={4} defaultValue={kept.message} />}</Field>
        <Trap />
      </div>
      <Submit>Send enquiry</Submit>
      <p className="soft">You don’t pay anything here. We use your details only to reply to you. See <Link href="/privacy">privacy</Link>.</p>
    </form>
  );
}
