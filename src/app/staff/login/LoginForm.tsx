"use client";
import { useActionState } from "react";
import { Field, Outcome, Submit, type FormState } from "@/components/Form";
import { logIn } from "../actions";
export function LoginForm() {
  const [state, action] = useActionState<FormState, FormData>(logIn, {});
  return (
    <form action={action}>
      <Outcome state={state} />
      <Field name="password" label="Password" type="password" autoComplete="current-password" required />
      <Submit>Sign in</Submit>
    </form>
  );
}
