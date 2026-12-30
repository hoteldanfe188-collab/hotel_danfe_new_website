import type { Metadata } from "next";
import { getDetails } from "@/lib/hotel";
import { ContactForm } from "./ContactForm";
export const metadata: Metadata = { title: "Contact", description: "Phone, email, address and directions for Hotel Danfe." };
export default async function Contact() {
  const d = await getDetails();
  const soon = <span className="soft">To be added</span>;
  return (
    <section className="band">
      <h1>Contact</h1>
      <div className="split">
        <div>
          <dl className="facts">
            <div><dt>Phone</dt><dd>{d.phone ? <a href={`tel:${d.phone.replace(/[^+\d]/g, "")}`}>{d.phone}</a> : soon}</dd></div>
            <div><dt>Email</dt><dd>{d.email ? <a href={`mailto:${d.email}`}>{d.email}</a> : soon}</dd></div>
            <div><dt>Address</dt><dd className="lines">{d.address || soon}{d.map_url && <><br /><a href={d.map_url}>Open the map</a></>}</dd></div>
            <div><dt>Check-in</dt><dd>{d.check_in_time || soon}</dd></div>
            <div><dt>Check-out</dt><dd>{d.check_out_time || soon}</dd></div>
          </dl>
          {d.directions && <><h2>How to get here</h2><p className="lines">{d.directions}</p></>}
          {d.cancellation && <><h2>Cancellation</h2><p className="lines">{d.cancellation}</p></>}
        </div>
        <div><h2>Send a message</h2><ContactForm /></div>
      </div>
    </section>
  );
}
