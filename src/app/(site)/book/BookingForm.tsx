"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { BookingSummary } from "@/components/BookingSummary";
import { Field, Outcome, Submit, Trap } from "@/components/Form";
import { addDays, isDate, nightsBetween } from "@/lib/dates";
import { money } from "@/lib/money";
import { requestBooking, type BookingState } from "../actions";

type Choice = { id: number; name: string; price: string | null; max_guests: number; is_sample: boolean };
type Start = { checkIn: string; checkOut: string; guests: string; rooms: string; roomId: string };

export function BookingForm({ rooms, free, start, today, tomorrow, currency, cancellation }: {
  rooms: Choice[]; free: Record<string, number> | null; start: Start; today: string; tomorrow: string; currency: string; cancellation: string;
}) {
  const [state, action] = useActionState<BookingState, FormData>(requestBooking, {});
  const [stay, setStay] = useState(start);
  const set = (k: keyof Start) => (e: React.ChangeEvent<HTMLInputElement>) => setStay({ ...stay, [k]: e.target.value });

  if (state.booking) return (
    <div className="panel">
      <Outcome state={{ done: "Your request has been sent. Your room is not confirmed yet.", stamp: state.stamp }} />
      <p>The hotel will contact you at {state.booking.email} or {state.booking.phone}.</p>
      <BookingSummary booking={state.booking} />
      <p>Please write down the reference. With it and your email address you can <Link href="/my-booking">check your booking</Link> at any time.</p>
    </div>
  );

  const nights = isDate(stay.checkIn) && isDate(stay.checkOut) ? nightsBetween(stay.checkIn, stay.checkOut) : 0;
  const room = rooms.find((r) => String(r.id) === stay.roomId);
  const total = room?.price && nights > 0 ? money(Number(room.price) * nights * (Number(stay.rooms) || 1), currency) : null;
  // What is free was worked out for the dates the page opened with, so hide it once they change.
  const known = free && stay.checkIn === start.checkIn && stay.checkOut === start.checkOut ? free : null;

  return (
    <form action={action} noValidate>
      <Outcome state={state} />
      <fieldset>
        <legend>Your stay</legend>
        <div className="row">
          <Field name="checkIn" label="Arrival" state={state}>{(p) => <input {...p} type="date" min={today} value={stay.checkIn} onChange={set("checkIn")} />}</Field>
          <Field name="checkOut" label="Departure" state={state}>{(p) => (
            <input {...p} type="date" min={isDate(stay.checkIn) ? addDays(stay.checkIn, 1) : tomorrow} value={stay.checkOut} onChange={set("checkOut")} />)}</Field>
        </div>
        <div className="row">
          <Field name="guests" label="Guests" state={state}>{(p) => <input {...p} type="number" min="1" max="99" value={stay.guests} onChange={set("guests")} />}</Field>
          <Field name="rooms" label="Rooms" state={state}>{(p) => <input {...p} type="number" min="1" max="10" value={stay.rooms} onChange={set("rooms")} />}</Field>
        </div>
        <div className="field" role="radiogroup" aria-labelledby="room-label">
          <p className="label" id="room-label">Room type</p>
          {state.errors?.roomId && <p className="error">{state.errors.roomId}</p>}
          {rooms.map((r) => {
            const full = known?.[r.id] === 0;
            const price = money(r.price, currency);
            return (
              <label key={r.id} className="choice">
                <input type="radio" name="roomId" value={r.id} checked={stay.roomId === String(r.id)} onChange={set("roomId")} disabled={full} />
                <span><strong>{r.name}</strong> {r.is_sample && <span className="tag">Sample</span>}<br />
                  Sleeps {r.max_guests}. {price ? `${price} a night.` : "Price on request."} {known && (full ? "Full on your dates." : "Free on your dates.")}</span>
              </label>
            );
          })}
        </div>
        {nights > 0 && <p className="total">{nights} {nights === 1 ? "night" : "nights"}{total && <>, about <strong>{total}</strong> in total</>}</p>}
      </fieldset>
      <fieldset key={state.stamp}>
        <legend>About you</legend>
        <Field name="name" label="Full name" state={state} autoComplete="name" />
        <div className="row">
          <Field name="email" label="Email" state={state} type="email" autoComplete="email" />
          <Field name="phone" label="Phone" state={state} type="tel" autoComplete="tel" hint="With the country code, if you can" />
        </div>
        <Field name="message" label="Anything we should know?" optional state={state} hint="Arrival time, children, special needs">
          {(p) => <textarea {...p} rows={4} defaultValue={state.values?.message} />}</Field>
        <Trap />
      </fieldset>
      {cancellation && <><h2>Cancellation</h2><p className="lines">{cancellation}</p></>}
      <Submit>Send booking request</Submit>
      <p className="soft">We use your details only to handle this booking. See <Link href="/privacy">privacy</Link>.</p>
    </form>
  );
}
