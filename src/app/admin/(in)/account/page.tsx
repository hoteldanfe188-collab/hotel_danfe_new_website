import type { Metadata } from "next";
import { AccountForm } from "@/components/admin/TeamForms";
import { requireUser } from "@/lib/auth";
export const metadata: Metadata = { title: "Your account" };
export default async function Account() {
  const user = await requireUser();
  return <><div className="head"><h1>Your account</h1></div><div className="glass panel narrow"><p>{user.email}, {user.role}</p><AccountForm name={user.name} /></div></>;
}
