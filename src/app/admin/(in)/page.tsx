import type { Metadata } from "next";
import Link from "next/link";
import { Board, type Card } from "@/components/admin/Board";
import { Ranked, Series } from "@/components/admin/Charts";
import { requireUser } from "@/lib/auth";
import { addDays, showDate } from "@/lib/dates";
import { db, getLeftovers, getSettings, hotelToday } from "@/lib/hotel";
import { mailReady } from "@/lib/mail";
import { statuses, zoneName, type Status } from "@/lib/queries";
import { seoGaps } from "@/lib/seoGaps";
export const metadata: Metadata = { title: { absolute: "Dashboard | Danfe admin" } };

const short = (day: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short" }).format(new Date(day + "T00:00:00Z"));
const Stat = ({ value, note }: { value: string; note: string }) => <div className="stat"><strong>{value}</strong><span>{note}</span></div>;
const change = (now: number, before: number, what: string) => now === before ? `Same as the ${what} before` : `${Math.abs(now - before).toLocaleString("en")} ${now > before ? "more" : "fewer"} than the ${what} before`;

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser(), { denied } = await searchParams;
  const [d, today, s, leftovers, gaps] = await Promise.all([db(), hotelToday(), getSettings(), getLeftovers(), seoGaps()]);
  const zone = zoneName(s.timezone), from = addDays(today, -29), before = addDays(today, -59);
  const local = `(created_at at time zone '${zone}')::date`;
  const [byDay, byStatus, totals, packages, rooms, recent, arrivals, visits, top, source, weekdays, months, party, reply] = await Promise.all([
    d.query(`select ${local}::text as day, count(*)::int as n from enquiries where ${local} >= $1::text::date group by 1`, [from]),
    d.query("select status, count(*)::int as n from enquiries group by 1"),
    d.query(`select count(*) filter (where ${local} >= $1::text::date)::int as now, count(*) filter (where ${local} >= $2::text::date and ${local} < $1::text::date)::int as before from enquiries`, [from, before]),
    d.query("select p.id, p.name, count(e.id)::int as n from packages p left join enquiries e on e.kind = 'package' and e.item_id = p.id group by p.id, p.name order by n desc, p.position limit 6"),
    d.query("select r.id, r.name, count(e.id)::int as n from rooms r left join enquiries e on e.kind = 'room' and e.item_id = r.id group by r.id, r.name order by n desc, r.position limit 6"),
    d.query("select id, name, item_name, status, created_at from enquiries order by created_at desc, id desc limit 6"),
    d.query("select id, name, item_name, check_in, guests from enquiries where status = 'confirmed' and check_in >= $1 order by check_in limit 6", [today]),
    d.query("select day, sum(n)::int as n from visits where day >= $1 group by 1", [before]),
    d.query("select path, sum(n)::int as n from visits where day >= $1 group by 1 order by n desc limit 6", [from]),
    d.query("select kind, count(*)::int as n from enquiries group by 1"),
    d.query(`select extract(isodow from ${local})::int as d, count(*)::int as n from enquiries group by 1`),
    d.query("select substr(check_in, 1, 7) as m, count(*)::int as n from enquiries where check_in >= $1 group by 1", [today.slice(0, 7)]),
    d.query("select case when guests >= 5 then '5 or more' else guests::text end as g, count(*)::int as n from enquiries where guests is not null group by 1"),
    d.query("select percentile_cont(0.5) within group (order by extract(epoch from first_reply_at - created_at))::float as sec, count(*)::int as n from enquiries where first_reply_at is not null and created_at > now() - interval '30 days'"),
  ]);
  const map = (rows: Record<string, any>[], key: string) => new Map(rows.map((r) => [String(r[key]), Number(r.n)]));
  const days = Array.from({ length: 30 }, (_, i) => addDays(from, i)), perDay = map(byDay.rows, "day"), seen = map(visits.rows, "day"), status = map(byStatus.rows, "status"), kinds = map(source.rows, "kind");
  const views = days.reduce((a, x) => a + (seen.get(x) ?? 0), 0), viewsBefore = days.reduce((a, x) => a + (seen.get(addDays(x, -30)) ?? 0), 0);
  const now = totals.rows[0].now, hours = reply.rows[0].sec === null ? null : reply.rows[0].sec / 3600;
  const weekday = map(weekdays.rows, "d"), month = map(months.rows, "m"), sizes = map(party.rows, "g");
  const nextMonths = Array.from({ length: 6 }, (_, i) => { const t = new Date(Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1 + i, 1)); return t.toISOString().slice(0, 7); });
  const setup = [
    [leftovers.length === 0, leftovers.length ? `Replace ${leftovers.length} sample details` : "Sample details replaced", leftovers[0]?.href ?? "/admin/site"],
    [mailReady() && Boolean(s.alert_to), "Set up email alerts", "/admin/site?tab=alerts"],
    [Boolean(s.whatsapp), "Add the WhatsApp number", "/admin/site?tab=contact"],
    [gaps.photos > 0, "Add the first photos", "/admin/gallery"],
    [Boolean(s.google_business), "Link the Google Business Profile", "/admin/site?tab=contact"],
  ] as [boolean, string, string][];
  const chart = days.map((x) => ({ label: short(x), value: perDay.get(x) ?? 0 }));

  const cards: Card[] = [
    { id: "fresh", title: "New queries", w: 3, h: 1, body: <Stat value={String(status.get("new") ?? 0)} note="Waiting for a first reply" /> },
    { id: "month", title: "Queries in 30 days", w: 3, h: 1, body: <Stat value={String(now)} note={change(now, totals.rows[0].before, "30 days")} /> },
    { id: "views", title: "Page views in 30 days", w: 3, h: 1, body: <Stat value={views.toLocaleString("en")} note={change(views, viewsBefore, "30 days")} /> },
    { id: "reply", title: "Usual time to reply", w: 3, h: 1, body: <Stat value={hours === null ? "None yet" : hours < 1 ? `${Math.max(1, Math.round(hours * 60))} min` : `${hours.toFixed(hours < 10 ? 1 : 0)} h`} note="Median, last 30 days" /> },
    { id: "chart", title: "Queries by day", w: 8, h: 2, body: <Series points={chart} unit={["query", "queries"]} /> },
    { id: "status", title: "Queries by status", w: 4, h: 2, body: <Ranked empty="No queries yet" rows={(Object.keys(statuses) as Status[]).map((k) => ({ label: statuses[k], value: status.get(k) ?? 0, href: `/admin/queries?status=${k}` }))} /> },
    { id: "recent", title: "Latest queries", w: 6, h: 2, body: recent.rows.length ? <ul className="feed">{recent.rows.map((r) => <li key={r.id}><Link href={`/admin/queries/${r.id}`}>{r.name}</Link><span>{r.item_name || "General question"}</span><span className={`status ${r.status}`}>{statuses[r.status as Status]}</span></li>)}</ul> : <p className="soft">Queries from the website appear here.</p> },
    { id: "packages", title: "Popular packages", w: 6, h: 2, body: <Ranked empty="No package queries yet" rows={packages.rows.map((r) => ({ label: r.name, value: r.n, href: `/admin/content/packages/${r.id}` }))} /> },
    { id: "visits", title: "Page views by day", w: 8, h: 2, body: <Series line points={days.map((x) => ({ label: short(x), value: seen.get(x) ?? 0 }))} unit={["view", "views"]} /> },
    { id: "setup", title: "Before you go live", w: 4, h: 2, body: <ul className="todo">{setup.map(([done, label, href]) => <li key={label} className={done ? "done" : undefined}>{done ? <span>{label}</span> : <Link href={href}>{label}</Link>}<span>{done ? "Done" : "To do"}</span></li>)}</ul> },
    { id: "arrivals", title: "Next confirmed arrivals", w: 6, h: 2, body: arrivals.rows.length ? <ul className="feed">{arrivals.rows.map((r) => <li key={r.id}><Link href={`/admin/queries/${r.id}`}>{r.name}</Link><span>{r.item_name}{r.guests ? `, ${r.guests} guests` : ""}</span><span>{showDate(r.check_in)}</span></li>)}</ul> : <p className="soft">Confirmed queries with a coming check-in date appear here.</p> },
    { id: "rooms", title: "Popular rooms", w: 6, h: 2, body: <Ranked empty="No room queries yet" rows={rooms.rows.map((r) => ({ label: r.name, value: r.n, href: `/admin/content/rooms/${r.id}` }))} /> },
    { id: "pages", title: "Most opened pages, 30 days", w: 4, h: 2, body: <Ranked empty="No page views yet" rows={top.rows.map((r) => ({ label: r.path === "/" ? "Landing" : r.path, value: r.n, href: r.path }))} /> },
    { id: "seo", title: "SEO gaps", w: 4, h: 2, body: <Ranked empty="Every page has its own title and description, and every photo has alt text" rows={[{ label: "Pages without a meta title", value: gaps.titles, href: "/admin/seo" }, { label: "Pages without a meta description", value: gaps.descriptions, href: "/admin/seo" }, { label: "Photos without alt text", value: gaps.alts, href: "/admin/gallery" }, { label: "Pages without a photo", value: gaps.bare, href: "/admin/seo" }]} /> },
    { id: "source", title: "Where queries come from", w: 4, h: 2, body: <Ranked empty="No queries yet" rows={[{ label: "Rooms", value: kinds.get("room") ?? 0 }, { label: "Packages", value: kinds.get("package") ?? 0 }, { label: "General questions", value: kinds.get("contact") ?? 0 }]} /> },
    { id: "months", title: "Months guests ask for", w: 6, h: 2, shown: false, body: <Ranked empty="No dates asked for yet" rows={nextMonths.map((m) => ({ label: new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(m + "-01T00:00:00Z")), value: month.get(m) ?? 0 }))} /> },
    { id: "weekdays", title: "Queries by weekday", w: 6, h: 2, shown: false, body: <Ranked empty="No queries yet" rows={["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((label, i) => ({ label, value: weekday.get(String(i + 1)) ?? 0 }))} /> },
    { id: "party", title: "Guests per query", w: 4, h: 2, shown: false, body: <Ranked empty="No queries with guests yet" rows={["1", "2", "3", "4", "5 or more"].map((label) => ({ label: label === "1" ? "1 guest" : `${label} guests`, value: sizes.get(label) ?? 0 }))} /> },
    { id: "rate", title: "Queries per 100 page views", w: 4, h: 1, shown: false, body: <Stat value={views ? ((now / views) * 100).toFixed(1) : "None yet"} note="Last 30 days" /> },
  ];
  return <>{denied && <p className="note bad">Only an owner can open that page.</p>}<Board cards={cards} saved={user.board} /></>;
}
