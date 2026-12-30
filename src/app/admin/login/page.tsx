import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/SignInForms";
import { currentUser, setupProblem } from "@/lib/auth";
export const metadata: Metadata = { title: "Sign in" };
export default async function Login() {
  if (await currentUser()) redirect("/admin");
  const problem = await setupProblem();
  return <main className="door glass"><img src="/danfe/mark.webp" alt="" width={56} height={56} /><h1>Hotel Danfe admin</h1>{problem ? <p className="note bad">{problem}</p> : <LoginForm />}</main>;
}
