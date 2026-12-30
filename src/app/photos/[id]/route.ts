import { db } from "@/lib/hotel";
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{1,9}$/.test(id)) return new Response("Not found", { status: 404 });
  const small = new URL(request.url).searchParams.get("size") === "small";
  const { rows } = await (await db()).query(`select mime, ${small ? "coalesce(small, data)" : "data"} as data from photos where id = $1`, [Number(id)]);
  if (!rows[0]) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(rows[0].data), {
    headers: { "Content-Type": rows[0].mime, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
