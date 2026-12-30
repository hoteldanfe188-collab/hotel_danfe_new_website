import type { MetadataRoute } from "next";
import { getRooms } from "@/lib/hotel";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const rooms = (await getRooms()).map((r) => `/rooms/${r.slug}`);
  return ["/", "/rooms", ...rooms, "/book", "/gallery", "/about", "/contact", "/privacy"].map((p) => ({ url: site + p }));
}
