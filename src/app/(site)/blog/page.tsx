import Link from "next/link";
import { categoriesOf, Filters, PostCards } from "@/components/Cards";
import { getPosts } from "@/lib/hotel";
import { breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";
export const generateMetadata = () => pageMeta("/blog");
const EACH = 9;
export default async function Blog({ searchParams }: { searchParams: Promise<{ category?: string; page?: string }> }) {
  const [all, q] = await Promise.all([getPosts(), searchParams]);
  const options = categoriesOf(all), chosen = options.includes(q.category ?? "") ? q.category! : "";
  const posts = all.filter((p) => !chosen || p.category === chosen), last = Math.max(1, Math.ceil(posts.length / EACH));
  const page = Math.min(last, Math.max(1, Number(q.page) || 1));
  const link = (n: number) => `/blog?${new URLSearchParams({ ...(chosen && { category: chosen }), page: String(n) })}`;
  return (
    <section className="band">
      <JsonLd data={breadcrumbs([["Home", "/"], ["Blog", "/blog"]])} />
      <h1>Blog</h1>
      <Filters base="/blog" options={options} chosen={chosen} label="Blog category" />
      {posts.length === 0 ? <p>The first post is on its way.</p> : <PostCards posts={posts.slice((page - 1) * EACH, page * EACH)} />}
      {last > 1 && <nav className="pages" aria-label="More posts">{page > 1 && <Link href={link(page - 1)}>Newer posts</Link>}<span>Page {page} of {last}</span>{page < last && <Link href={link(page + 1)}>Older posts</Link>}</nav>}
    </section>
  );
}
