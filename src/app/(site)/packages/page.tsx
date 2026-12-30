import Link from "next/link";
import { categoriesOf, Filters, PackageCards } from "@/components/Cards";
import { getPackages, getSettings } from "@/lib/hotel";
import { breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";
export const generateMetadata = () => pageMeta("/packages");
export default async function Packages({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [all, s, { category }] = await Promise.all([getPackages(), getSettings(), searchParams]);
  const options = categoriesOf(all), chosen = options.includes(category ?? "") ? category! : "";
  return (
    <section className="band">
      <JsonLd data={breadcrumbs([["Home", "/"], ["Packages", "/packages"]])} />
      <h1>Packages</h1>
      <Filters base="/packages" options={options} chosen={chosen} label="Package category" />
      {all.length === 0 ? <p>Packages will be listed here soon. Please <Link href="/contact">contact the hotel</Link> in the meantime.</p>
        : <PackageCards packages={all.filter((p) => !chosen || p.category === chosen)} currency={s.currency} />}
    </section>
  );
}
