import Link from "next/link";
import { RichText } from "@/components/RichText";
import { getSettings } from "@/lib/hotel";
import { pageMeta } from "@/lib/seo";
export const generateMetadata = () => pageMeta("/privacy");
export default async function Privacy() {
  const s = await getSettings();
  return (
    <section className="band narrow">
      <h1>Privacy</h1>
      <h2>What we store</h2>
      <p>When you send an enquiry, we store what you type into the form: your name, phone number, email address, dates, number of guests and message. Hotel staff use it to reply to you and arrange your stay.</p>
      <p>To stop misuse of our forms, we keep a scrambled form of your internet address for about a day.</p>
      <h2>Cookies and visitor counts</h2>
      <p>This website has no advertising and no tracking cookies. We count how often each page is opened, without storing who opened it. Your browser remembers that you have seen the opening animation until you close the tab. The only cookie is for hotel staff who sign in.</p>
      <p>The map is loaded from Google only when you press “Show the map”. Google’s own privacy rules then apply.</p>
      <h2>Your information</h2>
      <p>To see, correct or delete what we hold about you, <Link href="/contact">contact the hotel</Link>.</p>
      {s.policy_privacy && <RichText text={s.policy_privacy} />}
    </section>
  );
}
