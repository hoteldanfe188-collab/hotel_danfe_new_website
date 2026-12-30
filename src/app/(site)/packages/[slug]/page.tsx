import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PackageCards, Price, Sample } from "@/components/Cards";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Gallery } from "@/components/Gallery";
import { Cover } from "@/components/Picture";
import { RichText } from "@/components/RichText";
import { enquiryChoices } from "@/lib/choices";
import { getPackages, getSettings, lines, movedTo } from "@/lib/hotel";
import { breadcrumbs, itemMeta, JsonLd, siteUrl } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = (await getPackages()).find((r) => r.slug === slug);
  return item ? itemMeta("/packages", item) : { title: "Package not found" };
}
export default async function PackagePage({ params }: Props) {
  const { slug } = await params;
  const [all, s, choices] = await Promise.all([getPackages(), getSettings(), enquiryChoices()]);
  const index = all.findIndex((r) => r.slug === slug), p = all[index];
  if (!p) {
    const moved = await movedTo(`/packages/${slug}`);
    if (moved) permanentRedirect(moved);
    notFound();
  }
  const others = all.filter((r) => r.id !== p.id).slice(0, 3), url = `${siteUrl()}/packages/${slug}`;
  return (
    <>
      <JsonLd data={{ "@graph": [breadcrumbs([["Home", "/"], ["Packages", "/packages"], [p.name, `/packages/${slug}`]]), {
        "@type": "Offer", name: p.name, description: p.summary, url, image: p.photos[0] && `${siteUrl()}/photos/${p.photos[0].id}`,
        ...(p.price && s.currency && !p.is_sample ? { price: p.price, priceCurrency: s.currency } : {}), offeredBy: { "@id": `${siteUrl()}/#hotel` },
      }] }} />
      <article className="band">
        <p className="trail"><Link href="/packages">Packages</Link></p>
        <div className="split wide-left">
          <div><Cover photo={p.photos[0]} index={index + 1} first />{p.photos.length > 1 && <Gallery photos={p.photos} filters={false} />}</div>
          <div>
            <h1>{p.name} <Sample on={p.is_sample} /></h1>
            <p className="lead">{p.summary}</p>
            <dl className="facts">
              <div><dt>Price</dt><dd><Price amount={p.price} currency={s.currency} after={p.price_note} /></dd></div>
              {p.duration && <div><dt>Duration</dt><dd>{p.duration}</dd></div>}
              {p.category && <div><dt>Category</dt><dd>{p.category}</dd></div>}
            </dl>
            <p><a className="button" href="#enquiry">Ask about this package</a></p>
          </div>
        </div>
        {p.description && <div className="below"><RichText text={p.description} /></div>}
        <div className="split below">
          {p.inclusions && <div><h2>Included</h2><ul className="ticks">{lines(p.inclusions).map((l) => <li key={l}>{l}</li>)}</ul></div>}
          {p.exclusions && <div><h2>Not included</h2><ul className="ticks not">{lines(p.exclusions).map((l) => <li key={l}>{l}</li>)}</ul></div>}
        </div>
        {p.terms && <div className="below"><h2>Terms</h2><p className="lines">{p.terms}</p></div>}
      </article>
      <section className="band sky"><div className="narrow"><h2>Ask about this package</h2><EnquiryForm kind="package" {...choices} chosen={`package:${p.id}`} /></div></section>
      {others.length > 0 && <section className="band"><h2>Other packages</h2><PackageCards packages={others} currency={s.currency} /></section>}
    </>
  );
}
