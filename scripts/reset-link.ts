// Makes a link for choosing a new password, for when email is not set up.
// Use: npm run reset-link -- name@example.com
import { createHash, randomBytes } from "node:crypto";
import { getDb } from "../src/lib/db.ts";
const email = (process.argv[2] ?? "").trim().toLowerCase(), db = await getDb();
const { rows } = await db.query("select id from users where email = $1", [email]);
if (!rows[0]) console.error("No account uses that email address.");
else {
  const token = randomBytes(32).toString("base64url");
  await db.query("insert into resets (token, user_id, expires_at) values ($1, $2, now() + interval '1 hour')", [createHash("sha256").update(token).digest("hex"), rows[0].id]);
  console.log(`Open this within one hour:\n${(process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "")}/admin/reset/${token}`);
}
await db.close();
