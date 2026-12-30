import Link from "next/link";
import { RichText } from "@/components/RichText";
import { getSettings } from "@/lib/hotel";
import { pageMeta } from "@/lib/seo";
export const generateMetadata = () => pageMeta("/cancellation");
export default async function Cancellation() {
  const text = (await getSettings()).policy_cancellation;
  return <section className="band narrow"><h1>Cancellation policy</h1>{text ? <RichText text={text} /> : <p>Please <Link href="/contact">ask the hotel</Link> about this.</p>}</section>;
}
