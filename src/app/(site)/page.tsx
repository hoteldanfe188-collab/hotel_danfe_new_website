import Link from "next/link";
import { preload } from "react-dom";
import { PackageCards, PostCards, RoomCards } from "@/components/Cards";
import { Intro } from "@/components/danfe/Intro";
import { Gallery } from "@/components/Gallery";
import { Map } from "@/components/Map";
import { Picture } from "@/components/Picture";
import { getPackages, getPhotos, getPosts, getReviews, getRooms, getSettings, pairs, photosOf } from "@/lib/hotel";
import { hotelFacts, JsonLd, pageMeta, siteUrl } from "@/lib/seo";
export const generateMetadata = () => pageMeta("/");

export default async function Home() {
  const [s, rooms, packages, photos, posts, reviews, beside] = await Promise.all([
    getSettings(), getRooms(), getPackages(), getPhotos(), getPosts(), getReviews(), photosOf("page:home")]);
  const featured = packages.filter((p) => p.is_featured), gallery = photos.filter((p) => p.in_gallery).slice(0, 6);
  preload("/danfe/perched.webp", { as: "image", fetchPriority: "high", imageSrcSet: "/danfe/perched-small.webp 560w, /danfe/perched.webp 1000w", imageSizes: "(max-width: 860px) 66vw, 480px" });
  return (
    <>
      <Intro />
      <JsonLd data={{ "@graph": [await hotelFacts(), { "@type": "WebSite", "@id": `${siteUrl()}/#website`, name: "Hotel Danfe", url: siteUrl(), publisher: { "@id": `${siteUrl()}/#hotel` } }] }} />
      <section className="hero">
        <svg className="ridges" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <path d="M0 190L170 110L300 160L470 60L590 130L720 80L880 170L1060 20L1210 130L1330 90L1440 150V420H0Z" fill="#c9bcd2" />
          <path d="M0 250C150 170 260 210 400 180C560 140 650 230 820 200C980 170 1080 120 1220 160C1330 190 1400 170 1440 160V420H0Z" fill="#6f83c0" />
          <path d="M0 320C200 250 330 300 520 270C720 240 860 310 1040 280C1200 250 1330 290 1440 260V420H0Z" fill="#2f4797" />
          <path d="M0 380C220 330 420 370 640 345C880 320 1120 380 1440 330V420H0Z" fill="#101a4a" />
        </svg>
        <div className="hero-in">
          <div className="hero-words">
            <h1>{s.hero_title}</h1>
            <p>{s.hero_text}</p>
            <div className="actions"><Link className="button" href="/contact">Send an enquiry</Link><Link className="button plain" href="/rooms">See the rooms</Link></div>
          </div>
          <div className="perch" data-perch>
            <img src="/danfe/branch.webp" srcSet="/danfe/branch-small.webp 560w, /danfe/branch.webp 1000w" sizes="(max-width: 860px) 66vw, 480px" width={1000} height={1375} alt="" />
            <img className="danfe" src="/danfe/perched.webp" srcSet="/danfe/perched-small.webp 560w, /danfe/perched.webp 1000w" sizes="(max-width: 860px) 66vw, 480px" width={1000} height={1375}
              fetchPriority="high" alt="Painting of a male danfe, the Himalayan monal, with a green crest, copper neck, blue-green wings and rust-coloured tail" />
          </div>
        </div>
      </section>
      <section className="band rise">
        <div className={beside[0] ? "split" : undefined}>
          <div>
            <h2>Why stay here</h2>
            <ul className="highlights">{pairs(s.highlights).map((h) => <li key={h.title}><h3>{h.title}</h3><p>{h.text}</p></li>)}</ul>
          </div>
          {beside[0] && <Picture photo={beside[0]} className="cover" />}
        </div>
      </section>
      {featured.length > 0 && (
        <section className="band sky rise">
          <div className="heading"><h2>Packages</h2><Link href="/packages">See all packages</Link></div>
          <PackageCards packages={featured.slice(0, 3)} currency={s.currency} />
        </section>
      )}
      {rooms.length > 0 && (
        <section className="band rise">
          <div className="heading"><h2>Rooms</h2><Link href="/rooms">Compare all rooms</Link></div>
          <RoomCards rooms={rooms.slice(0, 3)} currency={s.currency} />
        </section>
      )}
      {gallery.length > 0 && (
        <section className="band rise">
          <div className="heading"><h2>Around the hotel</h2><Link href="/gallery">Open the gallery</Link></div>
          <Gallery photos={gallery} filters={false} />
        </section>
      )}
      {reviews.length > 0 && (
        <section className="band night rise">
          <h2>What guests say</h2>
          <ul className="reviews">{reviews.slice(0, 6).map((r) => <li key={r.id}><blockquote>{r.description}</blockquote><p>{r.name}{r.source && <>, {r.source}</>}</p></li>)}</ul>
        </section>
      )}
      {posts.length > 0 && (
        <section className="band rise">
          <div className="heading"><h2>From the blog</h2><Link href="/blog">Read the blog</Link></div>
          <PostCards posts={posts.slice(0, 3)} />
        </section>
      )}
      <section className="band night">
        <div className="split">
          <div>
            <h2>Plan your stay</h2>
            <p>Send your dates and the hotel replies by phone or email. You don’t pay anything on this website.</p>
            <p><Link className="button light" href="/contact">Send an enquiry</Link></p>
          </div>
          {s.map_query && <Map place={s.map_query} />}
        </div>
      </section>
    </>
  );
}
