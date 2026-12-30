"use client";
import { useActionState } from "react";
import { Field, Outcome, Submit, type FormState } from "@/components/Form";
import type { Details } from "@/lib/hotel";
import { saveDetails } from "../../actions";
export function DetailsForm({ details, currencies, zones }: { details: Details; currencies: string[][]; zones: string[] }) {
  const [state, action] = useActionState<FormState, FormData>(saveDetails, {});
  const was = (k: keyof Details) => state.values?.[k] ?? details[k];
  const area = (name: keyof Details, label: string, rows: number, hint?: string) => (
    <Field name={name} label={label} state={state} hint={hint}>{(p) => <textarea {...p} rows={rows} defaultValue={was(name)} />}</Field>);
  return (
    <form action={action} noValidate>
      <Outcome state={state} />
      <div key={state.stamp}>
        <div className="row">
          <Field name="phone" label="Phone" state={state} defaultValue={was("phone")} />
          <Field name="email" label="Email" state={state} defaultValue={was("email")} />
        </div>
        {area("address", "Address", 3)}
        <Field name="map_url" label="Map link" state={state} defaultValue={was("map_url")} hint="In Google Maps, open your hotel, choose Share, and copy the link" />
        {area("directions", "How to get here", 4)}
        <div className="row">
          <Field name="check_in_time" label="Check-in time" state={state} defaultValue={was("check_in_time")} hint="Such as: from 1 pm" />
          <Field name="check_out_time" label="Check-out time" state={state} defaultValue={was("check_out_time")} hint="Such as: by 11 am" />
        </div>
        {area("cancellation", "Cancellation policy", 3)}
        {area("about", "About the hotel", 8, "Shown on the About page")}
        <div className="row">
          <Field name="currency" label="Currency for prices" state={state}>{(p) => (
            <select {...p} defaultValue={was("currency")}><option value="">Not chosen</option>{currencies.map(([code, name]) => <option key={code} value={code}>{`${code}, ${name}`}</option>)}</select>)}</Field>
          <Field name="timezone" label="Hotel’s time zone" state={state}>{(p) => (
            <select {...p} defaultValue={was("timezone")}><option value="">Not chosen (uses UTC)</option>{zones.map((z) => <option key={z}>{z}</option>)}</select>)}</Field>
        </div>
      </div>
      <Submit>Save details</Submit>
    </form>
  );
}
