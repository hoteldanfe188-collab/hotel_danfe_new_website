import Link from "next/link";
import { categoriesOf } from "@/components/Cards";
import { getFaqs } from "@/lib/hotel";
import { JsonLd, pageMeta } from "@/lib/seo";
export const generateMetadata = () => pageMeta("/faqs");
export default async function Faqs() {
  const faqs = await getFaqs(), groups = categoriesOf(faqs);
  if (faqs.some((f) => !f.category)) groups.push("");
  return (
    <section className="band narrow">
      {faqs.length > 0 && <JsonLd data={{ "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.name, acceptedAnswer: { "@type": "Answer", text: f.description } })) }} />}
      <h1>Questions and answers</h1>
      {groups.map((g) => (
        <div key={g} className="faqs">
          {g && <h2>{g}</h2>}
          {faqs.filter((f) => f.category === g).map((f) => <details key={f.id} open><summary><h3>{f.name}</h3></summary><p className="lines">{f.description}</p></details>)}
        </div>
      ))}
      <p>Can’t find it here? <Link href="/contact">Ask the hotel</Link>.</p>
    </section>
  );
}
