import { getPackages, getRooms, hotelToday } from "./hotel";
export async function enquiryChoices() {
  const [rooms, packages, today] = await Promise.all([getRooms(), getPackages(), hotelToday()]);
  return { today, rooms: rooms.map((r) => ({ value: `room:${r.id}`, name: r.name })), packages: packages.map((p) => ({ value: `package:${p.id}`, name: p.name })) };
}
