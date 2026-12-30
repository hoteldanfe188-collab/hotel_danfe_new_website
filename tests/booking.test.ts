import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { openLocal, type Database } from "../src/lib/db.ts";
import { checkBooking, createBooking, findBooking, roomsFree, setStatus, type BookingInput } from "../src/lib/booking.ts";
import { isDate, nightsBetween, todayIn } from "../src/lib/dates.ts";

const today = "2027-01-10";
const good: BookingInput = {
  roomId: 3, checkIn: "2027-02-01", checkOut: "2027-02-04", rooms: 1, guests: 2,
  name: "Test Guest", email: "guest@example.com", phone: "+1 555 0100", message: "",
};
let db: Database;
before(async () => { db = await openLocal(); });
after(() => db.close());

async function book(over: Partial<BookingInput> = {}) {
  const r = await createBooking(db, { ...good, ...over }, today, "");
  assert.ok("booking" in r, JSON.stringify(r));
  return r.booking;
}

test("dates", () => {
  assert.equal(isDate("2027-02-29"), false);
  assert.equal(isDate("2028-02-29"), true);
  assert.equal(nightsBetween("2027-03-27", "2027-03-29"), 2);
  assert.equal(todayIn("Asia/Tokyo", new Date("2027-01-01T20:00:00Z")), "2027-01-02");
});

test("a good request has no errors, and bad fields are each reported", () => {
  assert.deepEqual(checkBooking(good, today), {});
  const e = checkBooking({ ...good, checkIn: "2027-01-09", checkOut: "x", rooms: 0, guests: NaN, name: "", email: "a@b", phone: "abc" }, today);
  assert.deepEqual(Object.keys(e).sort(), ["checkIn", "checkOut", "email", "guests", "name", "phone", "rooms"]);
  assert.ok(checkBooking({ ...good, checkOut: good.checkIn }, today).checkOut);
  assert.ok(checkBooking({ ...good, checkOut: "2027-05-01" }, today).checkOut);
});

test("too many guests for the room is refused", async () => {
  const r = await createBooking(db, { ...good, guests: 5 }, today, "");
  assert.ok("errors" in r && r.errors.guests);
});

test("no room, or an unknown room, is refused", async () => {
  for (const roomId of [NaN, 999]) {
    const r = await createBooking(db, { ...good, roomId }, today, "");
    assert.ok("errors" in r && r.errors.roomId);
  }
});

test("only confirmed bookings take rooms, night by night", async () => {
  // The family room has 2 rooms. Two one-room stays that do not overlap use one room, not two.
  const a = await book({ checkIn: "2027-02-01", checkOut: "2027-02-03" });
  const b = await book({ checkIn: "2027-02-03", checkOut: "2027-02-05" });
  assert.equal(await roomsFree(db, 3, "2027-02-01", "2027-02-05"), 2);
  assert.equal(await setStatus(db, a.id, "confirmed"), null);
  assert.equal(await setStatus(db, b.id, "confirmed"), null);
  assert.equal(await roomsFree(db, 3, "2027-02-01", "2027-02-05"), 1);
  assert.equal(await roomsFree(db, 3, "2027-02-05", "2027-02-06"), 2);

  const c = await book({ checkIn: "2027-02-02", checkOut: "2027-02-04" });
  const d = await book({ checkIn: "2027-02-02", checkOut: "2027-02-04" });
  assert.equal(await setStatus(db, c.id, "confirmed"), null);
  assert.match((await setStatus(db, d.id, "confirmed"))!, /Not confirmed/);
  const full = await createBooking(db, { ...good, checkIn: "2027-02-02", checkOut: "2027-02-03" }, today, "");
  assert.ok("errors" in full && /full/.test(full.errors.roomId));

  assert.equal(await setStatus(db, c.id, "cancelled"), null);
  assert.equal(await setStatus(db, d.id, "confirmed"), null);
});

test("a guest finds a booking only with the right email", async () => {
  const a = await book({ checkIn: "2027-03-01", checkOut: "2027-03-02" });
  assert.equal((await findBooking(db, a.reference.toLowerCase(), "GUEST@example.com"))?.id, a.id);
  assert.equal(await findBooking(db, a.reference, "other@example.com"), null);
});
