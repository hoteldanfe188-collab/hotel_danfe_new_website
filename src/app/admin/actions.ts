"use server";
import { redirect } from "next/navigation";
import { after } from "next/server";
import type { FormState } from "@/components/Form";
import { MIN_PASSWORD, makeResetLink, redeemResetLink, setupProblem, signIn, signOut, tooMany } from "@/lib/auth";
import { cleanText } from "@/lib/check";
import { db } from "@/lib/hotel";
import { mailReady, sendMail } from "@/lib/mail";

const problem = (text: string): FormState => ({ stamp: Date.now(), problem: text });

export async function logIn(_: FormState, form: FormData): Promise<FormState> {
  if (await tooMany("login", 10, 15)) return problem("Too many tries. Please wait 15 minutes.");
  if (await setupProblem()) return problem("The first account is not set up yet.");
  if (!(await signIn(cleanText(form.get("email")), String(form.get("password") ?? "").slice(0, 200))))
    return { ...problem("That email and password do not match an account."), values: { email: cleanText(form.get("email")) } };
  redirect("/admin");
}
export async function logOut() { await signOut(); redirect("/admin/login"); }

export async function askReset(_: FormState, form: FormData): Promise<FormState> {
  if (await tooMany("reset", 5, 60)) return problem("Too many tries. Please wait an hour.");
  if (!mailReady()) return problem("This website cannot send email yet. Ask the owner for a reset link, or see “Forgotten password” in README.md.");
  const { rows } = await (await db()).query("select id, email from users where email = $1", [cleanText(form.get("email")).toLowerCase()]);
  const user = rows[0];
  // Sent after the answer, so a slow mail server holds nobody up and the wait does not give away who has an account.
  if (user) after(async () => {
    const text = `Open this link within one hour to choose a new password:\n\n${await makeResetLink(user.id, 1)}\n\nIf you did not ask for this, you can ignore this email.`;
    await sendMail({ to: user.email, subject: "Reset your Hotel Danfe admin password", text }).catch((e) => console.error("Reset email not sent:", e.message));
  });
  return { stamp: Date.now(), done: "If that address has an account, a reset link is on its way. It works for one hour." };
}
export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const password = String(form.get("password") ?? "");
  if (await tooMany("reset", 10, 60)) return problem("Too many tries. Please wait an hour.");
  if (password.length < MIN_PASSWORD || password.length > 200) return { stamp: Date.now(), errors: { password: `Use at least ${MIN_PASSWORD} characters.` } };
  if (!(await redeemResetLink(String(form.get("token") ?? ""), password))) return problem("This link has expired or was already used. Ask for a new one.");
  redirect("/admin");
}
