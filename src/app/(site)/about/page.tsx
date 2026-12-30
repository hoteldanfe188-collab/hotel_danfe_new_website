import Link from "next/link";
import { Gallery } from "@/components/Gallery";
import { Map } from "@/components/Map";
import { RichText } from "@/components/RichText";
import { getSettings, lines, pairs, photosOf } from "@/lib/hotel";
import { pageMeta } from "@/lib/seo";
export const generateMetadata = () => pageMeta("/about");
export default async function About() {
  const [s, photos] = await Promise.all([getSettings(), photosOf("page:about")]);
  return (
    <>
      <section className="band">
        <h1>About the hotel</h1>
        <div className="split">
          <div>
            {s.about_story && <RichText text={s.about_story} />}
            {photos.length > 0 && <Gallery photos={photos} filters={false} />}
          </div>
          <div>
            {s.about_facilities && <><h2>Facilities</h2><ul className="ticks">{lines(s.about_facilities).map((l) => <li key={l}>{l}</li>)}</ul></>}
            {s.about_team && <><h2>Team</h2><dl className="facts">{pairs(s.about_team).map((p) => <div key={p.title}><dt>{p.title}</dt><dd>{p.text}</dd></div>)}</dl></>}
          </div>
        </div>
      </section>
      <section className="band sky">
        <div className="split centre">
          <img className="bird" src="/danfe/perched.webp" srcSet="/danfe/perched-small.webp 560w, /danfe/perched.webp 1000w" sizes="400px" width={1000} height={1375} loading="lazy" alt="Painting of a male danfe" />
          <div>
            <h2>The bird in our name</h2>
            <p>Danfe is the Nepali name for the Himalayan monal, a pheasant of the high mountains and the national bird of Nepal.</p>
            <p><Link href="/blog/what-is-a-danfe">Read more about the danfe</Link></p>
          </div>
        </div>
      </section>
      <section className="band night"><div className="split"><div><h2>Where we are</h2><p className="lines">{s.address}</p><p><Link className="button light" href="/contact">Contact the hotel</Link></p></div>{s.map_query && <Map place={s.map_query} />}</div></section>
    </>
  );
}
