import Link from "next/link";
import { RichText } from "@/components/RichText";
import { getSettings } from "@/lib/hotel";
import { pageMeta } from "@/lib/seo";
export const generateMetadata = () => pageMeta("/terms");
export default async function Terms() {
  const text = (await getSettings()).policy_terms;
  return <section className="band narrow"><h1>Booking terms</h1>{text ? <RichText text={text} /> : <p>Please <Link href="/contact">ask the hotel</Link> about this.</p>}</section>;
}
