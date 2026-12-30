"use client";
import { useActionState } from "react";
import { Field, Outcome, Submit, Trap, type FormState } from "@/components/Form";
import { sendMessage } from "../actions";
export function ContactForm() {
  const [state, action] = useActionState<FormState, FormData>(sendMessage, {});
  return (
    <form action={action} noValidate>
      <Outcome state={state} />
      <div key={state.stamp}>
        <Field name="name" label="Name" state={state} autoComplete="name" />
        <Field name="email" label="Email" state={state} type="email" autoComplete="email" />
        <Field name="phone" label="Phone" optional state={state} type="tel" autoComplete="tel" />
        <Field name="message" label="Message" state={state}>{(p) => <textarea {...p} rows={5} defaultValue={state.values?.message} />}</Field>
        <Trap />
      </div>
      <Submit>Send message</Submit>
    </form>
  );
}
