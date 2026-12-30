import Link from "next/link";
import { HeroScene } from "@/components/Danfe";
import { RoomList } from "@/components/RoomList";
import { addDays } from "@/lib/dates";
import { getDetails, getPhotos, getRooms, hotelToday } from "@/lib/hotel";

export default async function Home() {
  const [rooms, d, photos, today] = await Promise.all([getRooms(), getDetails(), getPhotos(), hotelToday()]);
  return (
    <>
      <section className="hero">
        <HeroScene />
        <div className="hero-words">
          <h1>Hotel Danfe</h1>
          <p>Danfe is the Nepali name for the Himalayan monal, the national bird of Nepal.</p>
        </div>
      </section>
      <section className="quick-band" aria-label="Find a room">
        <form className="quick" action="/book">
          <label>Arrival<input type="date" name="checkIn" min={today} defaultValue={addDays(today, 1)} required /></label>
          <label>Departure<input type="date" name="checkOut" min={addDays(today, 1)} defaultValue={addDays(today, 2)} required /></label>
          <label>Guests<input type="number" name="guests" min="1" max="40" defaultValue="2" required /></label>
          <button className="button">See free rooms</button>
        </form>
      </section>
      <section className="band">
        <div className="heading"><h2>Rooms</h2><Link href="/rooms">See all rooms</Link></div>
        <RoomList rooms={rooms.slice(0, 3)} currency={d.currency} />
      </section>
      {photos.length > 0 && (
        <section className="band flush">
          <div className="heading"><h2>Around the hotel</h2><Link href="/gallery">See all photos</Link></div>
          <div className="strip">{photos.slice(0, 4).map((p) => <img key={p.id} src={`/photos/${p.id}`} alt={p.alt} loading="lazy" />)}</div>
        </section>
      )}
      <section className="band night">
        <h2>How booking works</h2>
        <ol className="steps">
          <li><h3>Send a request</h3><p>Choose your dates and room. You don’t pay anything on this website.</p></li>
          <li><h3>We check and reply</h3><p>The hotel looks at your request and contacts you by phone or email.</p></li>
          <li><h3>Your room is confirmed</h3><p>You can check the status here at any time with your booking reference.</p></li>
        </ol>
        <p><Link className="button light" href="/book">Request a booking</Link></p>
      </section>
      <section className="band sky">
        <div className="split">
          <div>
            <h2>Find us</h2>
            <p className="lines">{d.address || "The address will be added here soon."}</p>
            {d.map_url && <p><a href={d.map_url}>Open the map</a></p>}
          </div>
          <div>
            <h2>Ask us anything</h2>
            <p>Questions about a room, a group or a longer stay? Send the hotel a message.</p>
            <p><Link className="button" href="/contact">Contact the hotel</Link></p>
          </div>
        </div>
      </section>
    </>
  );
}
