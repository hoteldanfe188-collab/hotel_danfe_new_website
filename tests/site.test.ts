import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { checkEnquiry, csvCell, readFields, slugify } from "../src/lib/check.ts";
import { isDate, nightsBetween, todayIn } from "../src/lib/dates.ts";
import { openLocal, type Database } from "../src/lib/db.ts";
import { contentTypes } from "../src/lib/fields.ts";
import { findQueries } from "../src/lib/queries.ts";
import { schema } from "../src/lib/schema.ts";

let db: Database;
before(async () => { db = await openLocal(); });
after(() => db.close());
const form = (o: Record<string, string>) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };

test("dates", () => {
  assert.equal(isDate("2027-02-29"), false);
  assert.equal(nightsBetween("2027-03-27", "2027-03-29"), 2);
  assert.equal(todayIn("Asia/Kathmandu", new Date("2027-01-01T19:00:00Z")), "2027-01-02");
});

test("every admin form field has a column in the database", async () => {
  for (const [table, t] of Object.entries(contentTypes)) {
    const { rows } = await db.query("select column_name from information_schema.columns where table_name = $1", [table]);
    const columns = rows.map((r) => r.column_name);
    for (const f of [...t.fields, ...t.side, ...t.seo]) assert.ok(columns.includes(f.name), `${table}.${f.name}`);
  }
});

test("starting twice does not add the samples twice, or bring back deleted ones", async () => {
  const count = async () => (await db.query("select (select count(*) from rooms)::int as r, (select count(*) from faqs)::int as f")).rows[0];
  const first = await count();
  await db.query("delete from rooms where slug = 'twin-room'");
  await db.transaction(async (tx) => { for (const s of schema.split(/;\s*\n/).filter((x) => x.trim())) await tx.query(s); });
  assert.deepEqual(await count(), { r: first.r - 1, f: first.f });
});

test("enquiry checks", () => {
  const good = { name: "Guest", phone: "+977 1 5550100", email: "g@example.com", checkIn: "2027-02-01", checkOut: "2027-02-03", guests: "2", message: "" };
  assert.deepEqual(checkEnquiry(good, "2027-01-10", true), {});
  assert.deepEqual(Object.keys(checkEnquiry({ ...good, checkIn: "2027-01-09", checkOut: "", guests: "0", email: "x", phone: "abc", name: "" }, "2027-01-10", true)).sort(),
    ["checkIn", "checkOut", "email", "guests", "name", "phone"]);
  assert.deepEqual(checkEnquiry({ ...good, checkIn: "", checkOut: "", guests: "", message: "Hello" }, "2027-01-10", false), {});
  assert.ok(checkEnquiry({ ...good, checkIn: "", checkOut: "", guests: "" }, "2027-01-10", false).message);
  assert.ok(checkEnquiry({ ...good, checkOut: "2027-02-01" }, "2027-01-10", true).checkOut);
  // A header trick in the email address must not reach the mail server.
  assert.ok(checkEnquiry({ ...good, email: "a@example.com\nBcc: b@example.com" }, "2027-01-10", true).email);
});

test("form fields are checked and cleaned", () => {
  const all = [...contentTypes.packages.fields, ...contentTypes.packages.side];
  const ok = readFields(all, form({ name: " Trek ", price: "12,500.50", position: "2", is_visible: "on" }));
  assert.deepEqual(ok.errors, {});
  assert.equal(ok.data.name, "Trek"); assert.equal(ok.data.price, "12500.50"); assert.equal(ok.data.is_visible, true); assert.equal(ok.data.is_featured, false);
  assert.deepEqual(Object.keys(readFields(all, form({ price: "-5", position: "x" })).errors).sort(), ["name", "position", "price"]);
});

test("web addresses", () => {
  assert.equal(slugify("Khaptad’s Best Walk! (4 nights)"), "khaptads-best-walk-4-nights");
  assert.equal(slugify("डाँफे"), "");
});

test("CSV cells cannot run as spreadsheet formulas, and phone numbers stay readable", () => {
  assert.equal(csvCell("=1+1"), "'=1+1");
  assert.equal(csvCell('say "hi", ok'), '"say ""hi"", ok"');
  assert.equal(csvCell("+977 555 0100"), "+977 555 0100");
  assert.equal(csvCell("+cmd|x"), "'+cmd|x");
});

test("queries are found by text, status and local date", async () => {
  const add = (name: string, at: string, status = "new") => db.query("insert into enquiries (reference, kind, name, phone, email, status, created_at) values ($1, 'contact', $2, '1234567', 'a@example.com', $3, $4)", [name, name, status, at]);
  await add("Asha 100%", "2027-01-01T19:00:00Z"); // already 2 January in Nepal
  await add("Bina", "2027-01-05T00:00:00Z", "closed");
  const names = async (f: object) => (await findQueries(db, f, "Asia/Kathmandu", 10)).rows.map((r) => r.name);
  assert.deepEqual(await names({}), ["Bina", "Asha 100%"]);
  assert.deepEqual(await names({ q: "100%" }), ["Asha 100%"]);
  assert.deepEqual(await names({ q: "%" }), ["Asha 100%"]);
  assert.deepEqual(await names({ status: "closed" }), ["Bina"]);
  assert.deepEqual(await names({ to: "2027-01-01" }), []);
  assert.deepEqual(await names({ from: "2027-01-02", to: "2027-01-02" }), ["Asha 100%"]);
  assert.deepEqual(await names({ status: "x' or 1=1", from: "bad" }), ["Bina", "Asha 100%"]);
});
