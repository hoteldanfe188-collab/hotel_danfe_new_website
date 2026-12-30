import { EnquiryForm } from "@/components/EnquiryForm";
import { Map } from "@/components/Map";
import { RichText } from "@/components/RichText";
import { enquiryChoices } from "@/lib/choices";
import { getSettings } from "@/lib/hotel";
import { hotelFacts, JsonLd, pageMeta } from "@/lib/seo";
export const generateMetadata = () => pageMeta("/contact");
export default async function Contact() {
  const [s, choices] = await Promise.all([getSettings(), enquiryChoices()]);
  const whatsapp = s.whatsapp.replace(/\D/g, "");
  return (
    <section className="band">
      <JsonLd data={await hotelFacts()} />
      <h1>Contact</h1>
      <div className="split">
        <div><h2>Send an enquiry</h2><EnquiryForm kind="contact" {...choices} /></div>
        <div>
          <dl className="facts">
            {s.phone && <div><dt>Phone</dt><dd><a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a></dd></div>}
            {s.email && <div><dt>Email</dt><dd><a href={`mailto:${s.email}`}>{s.email}</a></dd></div>}
            {whatsapp.length > 6 && <div><dt>WhatsApp</dt><dd><a href={`https://wa.me/${whatsapp}`} rel="noopener">{s.whatsapp}</a></dd></div>}
            <div><dt>Address</dt><dd className="lines">{s.address}</dd></div>
            {s.check_in_time && <div><dt>Check-in</dt><dd>{s.check_in_time}</dd></div>}
            {s.check_out_time && <div><dt>Check-out</dt><dd>{s.check_out_time}</dd></div>}
          </dl>
          {s.map_query && <Map place={s.map_query} />}
          {s.directions && <><h2>How to get here</h2><RichText text={s.directions} /></>}
        </div>
      </div>
    </section>
  );
}
