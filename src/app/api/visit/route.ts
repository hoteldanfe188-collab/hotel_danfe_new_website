import { hotelToday, db } from "@/lib/hotel";
// Counts page views per day. It stores no addresses, cookies or anything else about the visitor.
const known = /^\/(?:|rooms|packages|gallery|blog|about|experiences|contact|faqs|privacy|terms|cancellation|(?:rooms|packages|blog)\/[a-z0-9-]{1,80})$/;
export async function POST(request: Request) {
  const path = (await request.text()).slice(0, 120);
  if (known.test(path) && !/bot|crawl|spider|preview|headless/i.test(request.headers.get("user-agent") ?? "bot"))
    await (await db()).query(
      `insert into visits (day, path, n) select $1, $2, 1 where (select count(*) from visits where day = $1) < 500 or exists (select 1 from visits where day = $1 and path = $2)
       on conflict (day, path) do update set n = visits.n + 1`, [await hotelToday(), path]);
  return new Response(null, { status: 204 });
}
