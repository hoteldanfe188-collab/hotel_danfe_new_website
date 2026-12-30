import { Gallery } from "@/components/Gallery";
import { RichText } from "@/components/RichText";
import { getSettings, photosOf } from "@/lib/hotel";
import { pageMeta } from "@/lib/seo";
export const generateMetadata = () => pageMeta("/experiences");
export default async function Experiences() {
  const [s, dining, events] = await Promise.all([getSettings(), photosOf("page:dining"), photosOf("page:events")]);
  const parts = [["Dining", s.dining, dining], ["Halls and events", s.events, events], ["Nearby", s.nearby, []]] as const;
  const filled = parts.filter(([, text]) => text);
  return (
    <>
      <section className="band"><h1>{filled.length === 1 ? "Places to visit nearby" : "Dining, events and nearby"}</h1>
        {filled.length === 0 && <p>This page will be filled in soon.</p>}
        {filled.map(([name, text, photos]) => (
          <div className="below narrow sub" key={name}>{filled.length > 1 && <h2>{name}</h2>}<RichText text={text} />{photos.length > 0 && <Gallery photos={[...photos]} filters={false} />}</div>
        ))}
      </section>
    </>
  );
}
