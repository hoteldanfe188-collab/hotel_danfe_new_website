import type { Metadata } from "next";
import Link from "next/link";
import { Board, type Card } from "@/components/admin/Board";
import { Ranked, Ring, Series } from "@/components/admin/Charts";
import { requireUser } from "@/lib/auth";
import { addDays, showDate } from "@/lib/dates";
import { db, getLeftovers, getSettings, hotelToday } from "@/lib/hotel";
import { mailReady } from "@/lib/mail";
import { statuses, zoneName, type Status } from "@/lib/queries";
import { seoGaps } from "@/lib/seoGaps";
export const metadata: Metadata = { title: { absolute: "Dashboard | Danfe admin" } };

const short = (day: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short" }).format(new Date(day + "T00:00:00Z"));
const Stat = ({ value, note }: { value: string; note: string }) => <div className="stat"><strong>{value}</strong><span>{note}</span></div>;
const Lead = ({ value, note }: { value: string; note: string }) => <p className="lead"><strong>{value}</strong> {note}</p>;
// Days in each period, and days in each point of its charts.
const periods = { week: ["7 days", 7, 1], month: ["30 days", 30, 1], quarter: ["Quarter", 91, 7], year: ["12 months", 364, 28] } as const;
const change = (now: number, before: number, what: string) => now === before ? `Same as the ${what} before` : `${Math.abs(now - before).toLocaleString("en")} ${now > before ? "more" : "fewer"} than the ${what} before`;

const initials = (name: string) => name.split(/\s+/).map((w) => w.match(/[\p{L}\p{N}]/u)?.[0] ?? "").join("").slice(0, 2).toUpperCase() || "?";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string; period?: string }> }) {
  const user = await requireUser(), { denied, period = "" } = await searchParams;
  const chosen = (Object.hasOwn(periods, period) ? period : "month") as keyof typeof periods, [, span, step] = periods[chosen], spanName = chosen === "year" ? "12 months" : `${span} days`;
  const [d, today, s, leftovers, gaps] = await Promise.all([db(), hotelToday(), getSettings(), getLeftovers(), seoGaps()]);
  const zone = zoneName(s.timezone), from = addDays(today, 1 - span), before = addDays(today, 1 - 2 * span);
  const local = `(created_at at time zone '${zone}')::date`;
  const [byDay, byStatus, totals, packages, rooms, recent, arrivals, visits, top, source, weekdays, months, party, reply] = await Promise.all([
    d.query(`select ${local}::text as day, count(*)::int as n from enquiries where ${local} >= $1::text::date group by 1`, [before]),
    d.query("select status, count(*)::int as n from enquiries group by 1"),
    d.query(`select count(*) filter (where ${local} >= $1::text::date)::int as now, count(*) filter (where ${local} >= $2::text::date and ${local} < $1::text::date)::int as before from enquiries`, [from, before]),
    d.query(`select p.id, p.name, count(e.id)::int as n from packages p left join enquiries e on e.kind = 'package' and e.item_id = p.id and ${local} >= $1::text::date group by p.id, p.name order by n desc, p.position limit 6`, [from]),
    d.query(`select r.id, r.name, count(e.id)::int as n from rooms r left join enquiries e on e.kind = 'room' and e.item_id = r.id and ${local} >= $1::text::date group by r.id, r.name order by n desc, r.position limit 6`, [from]),
    d.query("select id, name, item_name, status, created_at from enquiries order by status = 'new' desc, created_at desc, id desc limit 5"),
    d.query("select id, name, item_name, check_in, guests from enquiries where status = 'confirmed' and check_in >= $1 order by check_in limit 6", [today]),
    d.query("select day, sum(n)::int as n from visits where day >= $1 group by 1", [before]),
    d.query("select path, sum(n)::int as n from visits where day >= $1 group by 1 order by n desc limit 6", [from]),
    d.query(`select kind, count(*)::int as n from enquiries where ${local} >= $1::text::date group by 1`, [from]),
    d.query(`select extract(isodow from ${local})::int as d, count(*)::int as n from enquiries where ${local} >= $1::text::date group by 1`, [from]),
    d.query("select substr(check_in, 1, 7) as m, count(*)::int as n from enquiries where check_in >= $1 group by 1", [today.slice(0, 7)]),
    d.query(`select case when guests >= 5 then '5 or more' else guests::text end as g, count(*)::int as n from enquiries where guests is not null and ${local} >= $1::text::date group by 1`, [from]),
    d.query(`select percentile_cont(0.5) within group (order by extract(epoch from first_reply_at - created_at))::float as sec, count(*)::int as n from enquiries where first_reply_at is not null and ${local} >= $1::text::date`, [from]),
  ]);
  const map = (rows: Record<string, any>[], key: string) => new Map(rows.map((r) => [String(r[key]), Number(r.n)]));
  const perDay = map(byDay.rows, "day"), seen = map(visits.rows, "day"), status = map(byStatus.rows, "status"), kinds = map(source.rows, "kind");
  const sum = (m: Map<string, number>, start: string, n: number) => Array.from({ length: n }, (_, i) => m.get(addDays(start, i)) ?? 0).reduce((a, x) => a + x, 0);
  const starts = Array.from({ length: span / step }, (_, i) => i * step);
  const points = (m: Map<string, number>) => starts.map((i) => ({ label: step === 1 ? short(addDays(from, i)) : `${short(addDays(from, i))} to ${short(addDays(from, i + step - 1))}`, value: sum(m, addDays(from, i), step) }));
  const views = sum(seen, from, span), viewsBefore = sum(seen, before, span);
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

  const waiting = status.get("new") ?? 0, asked = packages.rows.reduce((a, r) => a + r.n, 0), all = [...status.values()].reduce((a, n) => a + n, 0);
  const cards: Card[] = [
    { id: "chart", title: "Queries", w: 6, h: 2, tone: "copper", body: <><Lead value={String(now)} note={change(now, totals.rows[0].before, spanName)} /><p className="key" aria-hidden="true"><span>This period</span><span className="then">Before</span></p><Series line points={points(perDay)} before={starts.map((i) => sum(perDay, addDays(before, i), step))} unit={["query", "queries"]} /></> },
    { id: "status", title: "All queries", w: 3, h: 2, tone: "sky", body: <><Lead value={String(all)} note="since the start" /><Ranked empty="No queries yet" rows={(Object.keys(statuses) as Status[]).map((k) => ({ label: statuses[k], value: status.get(k) ?? 0, href: `/admin/queries?status=${k}` }))} /></> },
    { id: "packages", title: "Popular packages", w: 3, h: 2, tone: "teal", body: <><Lead value={String(asked)} note={asked === 1 ? "package query" : "package queries"} /><Ranked empty="No package queries yet" rows={packages.rows.map((r) => ({ label: r.name, value: r.n, href: `/admin/content/packages/${r.id}` }))} /></> },
    { id: "recent", title: waiting ? "Waiting for you" : "Latest queries", w: 6, h: 2, body: recent.rows.length ? <ul className="people">{recent.rows.map((r) => <li key={r.id}><i className={`face face${r.id % 5}`} aria-hidden="true">{initials(r.name)}</i><div><strong>{r.name}</strong><small>{r.item_name || "General question"}</small></div><Link className="pill" href={`/admin/queries/${r.id}`} aria-label={`${r.status === "new" ? "Reply to" : "Open"} ${r.name}`}>{r.status === "new" ? "Reply" : statuses[r.status as Status]}</Link></li>)}</ul> : <p className="soft">Queries from the website appear here.</p> },
    { id: "source", title: "Where queries come from", w: 3, h: 2, tone: "amber", body: <Ring word="queries" empty="No queries in this period" rows={[{ label: "Rooms", value: kinds.get("room") ?? 0 }, { label: "Packages", value: kinds.get("package") ?? 0 }, { label: "Questions", value: kinds.get("contact") ?? 0 }]} /> },
    { id: "visits", title: "Page views", w: 3, h: 2, tone: "night", body: <><Lead value={views.toLocaleString("en")} note={spanName} /><Series points={points(seen)} unit={["view", "views"]} /></> },
    { id: "fresh", title: "New queries", w: 4, h: 1, body: <Stat value={String(status.get("new") ?? 0)} note="Waiting for a first reply" /> },
    { id: "reply", title: "Usual time to reply", w: 4, h: 1, body: <Stat value={hours === null ? "None yet" : hours < 1 ? `${Math.max(1, Math.round(hours * 60))} min` : `${hours.toFixed(hours < 10 ? 1 : 0)} h`} note={`Median, ${spanName}`} /> },
    { id: "rate", title: "Queries per 100 page views", w: 4, h: 1, body: <Stat value={views ? ((now / views) * 100).toFixed(1) : "None yet"} note={`In ${spanName}`} /> },
    { id: "setup", title: "Before you go live", w: 6, h: 2, body: <ul className="todo">{setup.map(([done, label, href]) => <li key={label} className={done ? "done" : undefined}>{done ? <span>{label}</span> : <Link href={href}>{label}</Link>}<span>{done ? "Done" : "To do"}</span></li>)}</ul> },
    { id: "arrivals", title: "Next confirmed arrivals", w: 6, h: 2, body: arrivals.rows.length ? <ul className="feed">{arrivals.rows.map((r) => <li key={r.id}><Link href={`/admin/queries/${r.id}`}>{r.name}</Link><span>{r.item_name}{r.guests ? `, ${r.guests} guests` : ""}</span><span>{showDate(r.check_in)}</span></li>)}</ul> : <p className="soft">Confirmed queries with a coming check-in date appear here.</p> },
    { id: "rooms", title: "Popular rooms", w: 4, h: 2, body: <Ranked empty="No room queries yet" rows={rooms.rows.map((r) => ({ label: r.name, value: r.n, href: `/admin/content/rooms/${r.id}` }))} /> },
    { id: "pages", title: "Most opened pages", w: 4, h: 2, body: <Ranked empty="No page views yet" rows={top.rows.map((r) => ({ label: r.path === "/" ? "Landing" : r.path, value: r.n, href: r.path }))} /> },
    { id: "seo", title: "SEO gaps", w: 4, h: 2, body: <Ranked empty="Every page has its own title and description, and every photo has alt text" rows={[{ label: "Pages without a meta title", value: gaps.titles, href: "/admin/seo" }, { label: "Pages without a meta description", value: gaps.descriptions, href: "/admin/seo" }, { label: "Photos without alt text", value: gaps.alts, href: "/admin/gallery" }, { label: "Pages without a photo", value: gaps.bare, href: "/admin/seo" }]} /> },
    { id: "month", title: "Queries in this period", w: 4, h: 1, shown: false, body: <Stat value={String(now)} note={change(now, totals.rows[0].before, spanName)} /> },
    { id: "views", title: "Page views in this period", w: 4, h: 1, shown: false, body: <Stat value={views.toLocaleString("en")} note={change(views, viewsBefore, spanName)} /> },
    { id: "months", title: "Months guests ask for", w: 6, h: 2, shown: false, body: <Ranked empty="No dates asked for yet" rows={nextMonths.map((m) => ({ label: new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(m + "-01T00:00:00Z")), value: month.get(m) ?? 0 }))} /> },
    { id: "weekdays", title: "Queries by weekday", w: 6, h: 2, shown: false, body: <Ranked empty="No queries yet" rows={["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((label, i) => ({ label, value: weekday.get(String(i + 1)) ?? 0 }))} /> },
    { id: "party", title: "Guests per query", w: 4, h: 2, shown: false, body: <Ranked empty="No queries with guests yet" rows={["1", "2", "3", "4", "5 or more"].map((label) => ({ label: label === "1" ? "1 guest" : `${label} guests`, value: sizes.get(label) ?? 0 }))} /> },
  ];
  return <>{denied && <p className="note bad">Only an owner can open that page.</p>}<Board cards={cards} saved={user.board}>
    <nav className="tabs" aria-label="Period">{(Object.keys(periods) as (keyof typeof periods)[]).map((k) => <Link key={k} href={`/admin?period=${k}`} scroll={false} aria-current={k === chosen ? "page" : undefined}>{periods[k][0]}</Link>)}</nav>
  </Board></>;
}
