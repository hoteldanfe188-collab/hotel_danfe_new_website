import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Privacy" };
export default function Privacy() {
  return (
    <section className="band narrow">
      <h1>Privacy</h1>
      <h2>What we store</h2>
      <p>When you request a booking or send a message, we store what you type into the form: your name, email address, phone number, stay details and message. Hotel staff use it to reply to you and manage your stay.</p>
      <p>To stop misuse of our forms, we keep a scrambled form of your internet address for about a day.</p>
      <h2>Cookies and tracking</h2>
      <p>This website has no advertising and no visitor tracking. The only cookie is for hotel staff who sign in.</p>
      <h2>Your information</h2>
      <p>To see, correct or delete what we hold about you, <Link href="/contact">contact the hotel</Link>.</p>
    </section>
  );
}
