import type { Metadata } from "next";
import { Danfe } from "@/components/Danfe";
import { getDetails } from "@/lib/hotel";
export const metadata: Metadata = { title: "About", description: "About Hotel Danfe and the bird called danfe." };
export default async function About() {
  const d = await getDetails();
  return (
    <>
      <section className="band narrow">
        <h1>About the hotel</h1>
        <p className="lines">{d.about || "The story of Hotel Danfe will be told here soon."}</p>
      </section>
      <section className="band sky">
        <div className="split">
          <svg className="bird" viewBox="90 -25 640 475" role="img" aria-label="Drawing of a male danfe"><Danfe /></svg>
          <div>
            <h2>The bird called danfe</h2>
            <p>Danfe is what people in Nepal call the Himalayan monal, a pheasant of the high mountains and the national bird of Nepal.</p>
            <p>The male has a long metallic green crest, coppery feathers on the neck, a white rump and a rust-coloured tail.</p>
            <p>It lives in upper forests, grassy slopes and alpine meadows, mostly between 2,700 and 3,700 metres, and moves lower in winter.</p>
          </div>
        </div>
      </section>
    </>
  );
}
