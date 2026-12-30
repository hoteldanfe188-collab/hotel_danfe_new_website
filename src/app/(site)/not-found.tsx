import Link from "next/link";
export const metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <section className="band split centre">
      <div>
        <h1>This page has flown away</h1>
        <p>The address may have a typing mistake, or the page was removed.</p>
        <p className="actions"><Link className="button" href="/">Go to the home page</Link><Link className="button plain" href="/contact">Contact the hotel</Link></p>
      </div>
      <img className="bird" src="/danfe/branch.webp" width={1000} height={1375} loading="lazy" alt="" />
    </section>
  );
}
