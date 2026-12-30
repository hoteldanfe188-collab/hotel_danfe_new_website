import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { db } from "@/lib/hotel";
export async function GET() {
  const { rows } = await (await db()).query("select mime, data from photos where place = 'brand:favicon' order by position desc, id desc limit 1");
  const data = rows[0] ? new Uint8Array(rows[0].data) : new Uint8Array(await readFile(join(process.cwd(), "public/danfe/icon-180.png")));
  return new Response(data, { headers: { "Content-Type": rows[0]?.mime ?? "image/png", "Cache-Control": "public, max-age=300" } });
}
