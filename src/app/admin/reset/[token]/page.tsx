import type { Metadata } from "next";
import { ResetForm } from "@/components/admin/SignInForms";
export const metadata: Metadata = { title: "New password", referrer: "no-referrer" };
export default async function Reset({ params }: { params: Promise<{ token: string }> }) {
  return <main className="door glass"><h1>Choose a new password</h1><ResetForm token={(await params).token} /></main>;
}
