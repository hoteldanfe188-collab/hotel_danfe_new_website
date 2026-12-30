import type { Metadata } from "next";
import { ForgotForm } from "@/components/admin/SignInForms";
export const metadata: Metadata = { title: "Forgotten password" };
export default function Forgot() { return <main className="door glass"><h1>Forgotten password</h1><ForgotForm /></main>; }
