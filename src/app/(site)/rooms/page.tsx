import type { Metadata } from "next";
import { RoomList } from "@/components/RoomList";
import { getDetails, getRooms } from "@/lib/hotel";
export const metadata: Metadata = { title: "Rooms", description: "Room types at Hotel Danfe, with beds, number of guests and prices." };
export default async function Rooms() {
  const [rooms, d] = await Promise.all([getRooms(), getDetails()]);
  return <section className="band"><h1>Rooms</h1><RoomList rooms={rooms} currency={d.currency} /></section>;
}
