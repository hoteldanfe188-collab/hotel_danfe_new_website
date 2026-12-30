import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PostCards } from "@/components/Cards";
import { Cover } from "@/components/Picture";
import { RichText } from "@/components/RichText";
import { showDate } from "@/lib/dates";
import { getPosts, movedTo } from "@/lib/hotel";
import { breadcrumbs, itemMeta, JsonLd, siteUrl } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = (await getPosts()).find((r) => r.slug === slug);
  return post ? itemMeta("/blog", post) : { title: "Post not found" };
}
export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const all = await getPosts(), post = all.find((r) => r.slug === slug);
  if (!post) {
    const moved = await movedTo(`/blog/${slug}`);
    if (moved) permanentRedirect(moved);
    notFound();
  }
  const rest = all.filter((p) => p.id !== post.id);
  const related = [...rest.filter((p) => p.category && p.category === post.category), ...rest.filter((p) => !p.category || p.category !== post.category)].slice(0, 3);
  return (
    <>
      <JsonLd data={{ "@graph": [breadcrumbs([["Home", "/"], ["Blog", "/blog"], [post.name, `/blog/${slug}`]]), {
        "@type": "BlogPosting", headline: post.name, description: post.summary, datePublished: post.published_on || undefined, dateModified: post.updated_at.toISOString(),
        author: { "@type": post.author === "Hotel Danfe" || !post.author ? "Organization" : "Person", name: post.author || "Hotel Danfe" },
        publisher: { "@id": `${siteUrl()}/#hotel` }, mainEntityOfPage: `${siteUrl()}/blog/${slug}`, image: post.photos[0] && `${siteUrl()}/photos/${post.photos[0].id}`,
      }] }} />
      <article className="band narrow">
        <p className="trail"><Link href="/blog">Blog</Link></p>
        <h1>{post.name}</h1>
        <p className="soft">{[post.author && `By ${post.author}`, post.published_on && showDate(post.published_on)].filter(Boolean).join(", ")}</p>
        <p className="lead">{post.summary}</p>
        {post.photos[0] && <Cover photo={post.photos[0]} first />}
        <RichText text={post.description} />
        <p><Link className="button" href="/contact">Ask the hotel a question</Link></p>
      </article>
      {related.length > 0 && <section className="band sky"><h2>Related posts</h2><PostCards posts={related} /></section>}
    </>
  );
}
