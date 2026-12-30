"use client";
import Link from "next/link";
import { useActionState } from "react";
import { askReset, logIn, resetPassword } from "@/app/admin/actions";
import { Field, Outcome, Submit, type FormState } from "@/components/Form";
export function LoginForm() {
  const [state, action] = useActionState<FormState, FormData>(logIn, {});
  return (
    <form action={action}><Outcome state={state} />
      <div key={state.stamp}><Field name="email" label="Email" type="email" autoComplete="username" required state={state} />
      <Field name="password" label="Password" type="password" autoComplete="current-password" required /></div>
      <Submit>Sign in</Submit> <Link href="/admin/forgot">Forgotten password</Link>
    </form>
  );
}
export function ForgotForm() {
  const [state, action] = useActionState<FormState, FormData>(askReset, {});
  return <form action={action}><Outcome state={state} /><Field name="email" label="Email" type="email" autoComplete="username" required /><Submit>Send reset link</Submit> <Link href="/admin/login">Back to sign in</Link></form>;
}
export function ResetForm({ token }: { token: string }) {
  const [state, action] = useActionState<FormState, FormData>(resetPassword, {});
  return <form action={action}><Outcome state={state} /><input type="hidden" name="token" value={token} /><Field name="password" label="New password" hint="At least 12 characters" type="password" autoComplete="new-password" required state={state} /><Submit>Save password</Submit></form>;
}
