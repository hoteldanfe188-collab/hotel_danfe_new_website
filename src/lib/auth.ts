import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./hotel";

const COOKIE = "danfe_admin", HOURS = 24 * 7;
export type User = { id: number; name: string; email: string; role: "owner" | "staff"; board: string };
export const MIN_PASSWORD = 12;

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const derive = (password: string, salt: string) =>
  new Promise<Buffer>((done, fail) => scrypt(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? fail(e) : done(k))));
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await derive(password, salt)).toString("hex")}`;
}
async function matches(password: string, saved: string) {
  const [salt, key] = saved.split(":");
  // Do the same work for an unknown email, so the time taken does not reveal who has an account.
  const got = await derive(password, salt || "none");
  const want = Buffer.from(key || "00".repeat(64), "hex");
  return want.length === got.length && timingSafeEqual(got, want) && Boolean(key);
}

/** The first owner comes from ADMIN_EMAIL and ADMIN_PASSWORD, only while there are no accounts at all. */
export async function setupProblem(): Promise<string | null> {
  const d = await db();
  if ((await d.query("select 1 from users limit 1")).rows.length) return null;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(), password = process.env.ADMIN_PASSWORD ?? "";
  if (!email || password.length < MIN_PASSWORD)
    return `The first account is not set up. Add ADMIN_EMAIL and ADMIN_PASSWORD (at least ${MIN_PASSWORD} characters), as described in README.md.`;
  await d.query("insert into users (name, email, password, role) values ('Owner', $1, $2, 'owner') on conflict do nothing", [email, await hashPassword(password)]);
  return null;
}

export async function signIn(email: string, password: string): Promise<boolean> {
  const d = await db();
  const { rows } = await d.query("select id, password from users where email = $1", [email.trim().toLowerCase()]);
  if (!(await matches(password, rows[0]?.password ?? ""))) return false;
  await startSession(rows[0].id);
  return true;
}
export async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url"), d = await db();
  await d.query("delete from sessions where expires_at < now()");
  // Only a scrambled copy is stored, so a leaked database cannot be used to sign in.
  await d.query("insert into sessions (token, user_id, expires_at) values ($1, $2, now() + make_interval(hours => $3))", [sha(token), userId, HOURS]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: HOURS * 3600 });
}
export async function signOut() {
  const jar = await cookies(), token = jar.get(COOKIE)?.value;
  if (token) await (await db()).query("delete from sessions where token = $1", [sha(token)]);
  jar.delete(COOKIE);
}
export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value, d = await db();
  if (!token) return null;
  const { rows } = await d.query<User>("select u.id, u.name, u.email, u.role, u.board from sessions s join users u on u.id = s.user_id where s.token = $1 and s.expires_at > now()", [sha(token)]);
  return rows[0] ?? null;
});
/** Every admin page, action and download must call this first. Pass "owner" for things staff may not do. */
export async function requireUser(role?: "owner"): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  if (role === "owner" && user.role !== "owner") redirect("/admin?denied=1");
  return user;
}

export async function makeResetLink(userId: number, hours: number): Promise<string> {
  const token = randomBytes(32).toString("base64url"), d = await db();
  await d.query("delete from resets where expires_at < now() or user_id = $1", [userId]);
  await d.query("insert into resets (token, user_id, expires_at) values ($1, $2, now() + make_interval(hours => $3))", [sha(token), userId, hours]);
  return `${(process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "")}/admin/reset/${token}`;
}
export async function redeemResetLink(token: string, password: string): Promise<boolean> {
  const hash = await hashPassword(password), d = await db();
  const userId = await d.transaction(async (tx) => {
    const { rows } = await tx.query("delete from resets where token = $1 and expires_at > now() returning user_id", [sha(token)]);
    if (!rows[0]) return null;
    await tx.query("update users set password = $2 where id = $1", [rows[0].user_id, hash]);
    await tx.query("delete from sessions where user_id = $1", [rows[0].user_id]);
    return rows[0].user_id as number;
  });
  if (!userId) return false;
  await startSession(userId);
  return true;
}
export async function changePassword(user: User, current: string, next: string): Promise<boolean> {
  const d = await db();
  const { rows } = await d.query("select password from users where id = $1", [user.id]);
  if (!(await matches(current, rows[0]?.password ?? ""))) return false;
  await d.query("update users set password = $2 where id = $1", [user.id, await hashPassword(next)]);
  await d.query("delete from sessions where user_id = $1", [user.id]);
  await startSession(user.id);
  return true;
}

/** Counts one attempt for this visitor and says whether they are over the limit. */
export async function tooMany(action: string, limit: number, minutes: number): Promise<boolean> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const bucket = `${action}:${sha(ip).slice(0, 24)}`, d = await db();
  await d.query("delete from attempts where at < now() - interval '1 day'");
  await d.query("insert into attempts (bucket) values ($1)", [bucket]);
  const { rows } = await d.query<{ n: number }>(
    "select count(*)::int as n from attempts where bucket = $1 and at > now() - make_interval(mins => $2)", [bucket, minutes]);
  return rows[0].n > limit;
}
