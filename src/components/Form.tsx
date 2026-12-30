"use client";
import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

export type FormState = { errors?: Record<string, string>; values?: Record<string, string>; problem?: string; done?: string; stamp?: number };

export function Field({ name, label, state, hint, optional, children, ...input }: {
  name: string; label: string; state?: FormState; hint?: string; optional?: boolean;
  children?: (props: { id: string; name: string; "aria-invalid"?: true; "aria-describedby"?: string }) => React.ReactNode;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "children">) {
  const error = state?.errors?.[name];
  const described = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ") || undefined;
  const shared = { id: name, name, "aria-invalid": error ? (true as const) : undefined, "aria-describedby": described };
  return (
    <div className="field">
      <label htmlFor={name}>{label}{optional && <span className="soft"> (optional)</span>}</label>
      {hint && <p className="hint" id={`${name}-hint`}>{hint}</p>}
      {children ? children(shared) : <input {...input} {...shared} defaultValue={state?.values?.[name] ?? input.defaultValue} />}
      {error && <p className="error" id={`${name}-error`}>{error}</p>}
    </div>
  );
}

export function Submit({ children, className = "button", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending } = useFormStatus();
  return <button {...rest} className={className} disabled={pending}>{pending ? "One moment…" : children}</button>;
}

/** Says what went wrong (or right) after a form is sent, and moves keyboard and screen reader users to it. */
export function Outcome({ state }: { state: FormState }) {
  const ref = useRef<HTMLDivElement>(null);
  const text = state.problem ?? (state.errors ? "Please check the marked fields below." : state.done);
  useEffect(() => { if (state.stamp) ref.current?.focus(); }, [state.stamp]);
  if (!text) return null;
  const good = !state.problem && !state.errors;
  return <div ref={ref} tabIndex={-1} role={good ? "status" : "alert"} className={good ? "note good" : "note bad"}>{text}</div>;
}

/** A field people never see. Only automated spam fills it in. */
export const Trap = () => (
  <div className="trap" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
);
