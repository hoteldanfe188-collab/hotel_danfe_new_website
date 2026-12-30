import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isStaff, passwordProblem } from "@/lib/auth";
import { LoginForm } from "./LoginForm";
export const metadata: Metadata = { title: "Staff sign-in", robots: { index: false } };
export default async function Login() {
  if (await isStaff()) redirect("/staff");
  const problem = passwordProblem();
  return (
    <main className="band narrow">
      <h1>Staff sign-in</h1>
      {problem ? <p className="note bad">{problem}</p> : <LoginForm />}
      <p><Link href="/">Back to the website</Link></p>
    </main>
  );
}
