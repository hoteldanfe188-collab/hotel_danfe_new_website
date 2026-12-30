import type { MetadataRoute } from "next";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  const site = process.env.SITE_URL?.replace(/\/$/, "");
  return { rules: { userAgent: "*", disallow: "/staff" }, ...(site && { sitemap: `${site}/sitemap.xml` }) };
}
