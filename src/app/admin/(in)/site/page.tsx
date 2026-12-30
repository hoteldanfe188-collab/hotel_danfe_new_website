import type { Metadata } from "next";
import Link from "next/link";
import { AddPhoto, PhotoList } from "@/components/admin/Photos";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireUser } from "@/lib/auth";
import { settingGroups } from "@/lib/fields";
import { getPhotos, getSettings } from "@/lib/hotel";
import { mailReady } from "@/lib/mail";
import { sendTestMail } from "../actions";
export const metadata: Metadata = { title: "Site content" };
export default async function Site({ searchParams }: { searchParams: Promise<{ tab?: string; test?: string }> }) {
  await requireUser("owner");
  const { tab, test } = await searchParams, group = settingGroups.find((g) => g.id === tab) ?? settingGroups[0];
  const [s, all] = await Promise.all([getSettings(), getPhotos()]), names = new Intl.DisplayNames("en", { type: "currency" });
  const lists = { currencies: Intl.supportedValuesOf("currency").map((c) => [c, names.of(c) ?? c]), zones: ["UTC", "Asia/Kathmandu", ...Intl.supportedValuesOf("timeZone").filter((z) => z !== "UTC" && z !== "Asia/Kathmandu")] };
  return (
    <>
      <div className="head"><h1>Site content</h1></div>
      <nav className="tabs" aria-label="Section">{settingGroups.map((g) => <Link key={g.id} href={`/admin/site?tab=${g.id}`} aria-current={g === group ? "page" : undefined}>{g.title}</Link>)}</nav>
      <div className="narrow">
        <p>{group.about}</p>
        {group.id === "alerts" && !mailReady() && <p className="note bad">The website can’t send email yet. It needs SMTP_URL and MAIL_FROM from an email service. README.md explains how. Queries are saved in this panel either way.</p>}
        {test && <p className={test === "sent" ? "note good" : "note bad"}>{test === "sent" ? "Test email sent. Check your inbox and the spam folder." : "The test email could not be sent. Check SMTP_URL and MAIL_FROM."}</p>}
        {group.fields.length > 0 && <div className="glass panel"><SettingsForm key={group.id} group={group.id} values={s} lists={lists} photos={all.filter((p) => !p.place.startsWith("brand:")).map(({ id, alt }) => ({ id, alt }))} /></div>}
        {group.id === "alerts" && mailReady() && <form action={sendTestMail}><button className="button plain">Send me a test email</button></form>}
        {group.photos?.map((x) => { const photos = all.filter((p) => p.place === x.place), brand = x.place.startsWith("brand:"); return (
          <div className="glass panel" key={x.place}><h2>{x.label}</h2>
            {brand ? <img className="brandpic" src={photos[0] ? `/photos/${photos[0].id}` : x.place === "brand:share" ? "/danfe/share.jpg" : "/danfe/icon-180.png"} alt={`Current ${x.label.toLowerCase()}`} /> : photos.length > 0 && <PhotoList photos={photos} />}
            <AddPhoto place={x.place} label={brand ? "Choose a new picture" : "Add a photo"} /></div>); })}
      </div>
    </>
  );
}
