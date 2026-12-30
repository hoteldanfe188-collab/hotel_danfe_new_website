import type { Metadata } from "next";
import { LookupForm } from "./LookupForm";
export const metadata: Metadata = { title: "Check my booking", robots: { index: false } };
export default function MyBooking() {
  return <section className="band narrow"><h1>Check my booking</h1><LookupForm /></section>;
}
