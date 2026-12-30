"use client";
import Link from "next/link";
import { useActionState } from "react";
import { BookingSummary } from "@/components/BookingSummary";
import { Field, Outcome, Submit } from "@/components/Form";
import { lookUpBooking, type BookingState } from "../actions";
export function LookupForm() {
  const [state, action] = useActionState<BookingState, FormData>(lookUpBooking, {});
  return (
    <>
      <form action={action}>
        <Outcome state={state} />
        <div className="row" key={state.stamp}>
          <Field name="reference" label="Booking reference" state={state} placeholder="HD-" required autoComplete="off" />
          <Field name="email" label="Email used for the booking" state={state} type="email" required autoComplete="email" />
        </div>
        <Submit>Show my booking</Submit>
      </form>
      {state.booking && (
        <div className="panel" role="status">
          <BookingSummary booking={state.booking} />
          <p>To change or cancel, <Link href="/contact">contact the hotel</Link> and give your reference.</p>
        </div>
      )}
    </>
  );
}
