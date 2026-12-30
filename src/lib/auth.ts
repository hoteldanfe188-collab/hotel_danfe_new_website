import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { db } from "./hotel";

const COOKIE = "danfe_staff";
const HOURS = 12;

export function passwordProblem(): string | null {
  const p = process.env.STAFF_PASSWORD;
  if (!p) return "The staff password has not been set up yet. Add STAFF_PASSWORD, as described in README.md.";
  if (p.length < 12) return "STAFF_PASSWORD must be at least 12 characters long.";
  return null;
}
const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

// Changing STAFF_PASSWORD changes the key, so it signs everyone out.
async function sign(expires: string) {
  const { rows } = await (await db()).query("select value from settings where key = 'secret'");
  return createHmac("sha256", `${rows[0].value}:${process.env.STAFF_PASSWORD}`).update(expires).digest("hex");
}

export async function signIn(password: string): Promise<boolean> {
  if (passwordProblem() || !same(password, process.env.STAFF_PASSWORD!)) return false;
  const expires = String(Date.now() + HOURS * 3_600_000);
  (await cookies()).set(COOKIE, `${expires}.${await sign(expires)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: HOURS * 3600,
  });
  return true;
}
export async function signOut() {
  (await cookies()).delete(COOKIE);
}
export async function isStaff(): Promise<boolean> {
  await connection(); // read the password on every visit, never at build time
  if (passwordProblem()) return false;
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!expires || !signature || !(Number(expires) > Date.now())) return false;
  return same(signature, await sign(expires));
}
/** Every staff page and every staff action must call this first. */
export async function requireStaff() {
  if (!(await isStaff())) redirect("/staff/login");
}

/** Counts one attempt for this visitor and says whether they are over the limit. */
export async function tooMany(action: string, limit: number, minutes: number): Promise<boolean> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const bucket = `${action}:${createHash("sha256").update(ip).digest("hex").slice(0, 24)}`;
  const d = await db();
  await d.query("delete from attempts where at < now() - interval '1 day'");
  await d.query("insert into attempts (bucket) values ($1)", [bucket]);
  const { rows } = await d.query<{ n: number }>(
    "select count(*)::int as n from attempts where bucket = $1 and at > now() - make_interval(mins => $2)", [bucket, minutes]);
  return rows[0].n > limit;
}
