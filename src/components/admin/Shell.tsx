"use client";
import { BadgeInfo, BedDouble, BookOpen, CircleQuestionMark, ExternalLink, Images, Inbox, LayoutDashboard, LogOut, Menu, Moon, Package, PanelsTopLeft, Phone, Quote, Search, Sun, UserRound, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logOut } from "@/app/admin/actions";

const groups = [
  { name: "Work", items: [["/admin", "Dashboard", LayoutDashboard], ["/admin/queries", "Queries", Inbox]] },
  { name: "Website", items: [["/admin/content/rooms", "Rooms", BedDouble], ["/admin/content/packages", "Packages", Package], ["/admin/content/posts", "Blogs", BookOpen], ["/admin/gallery", "Gallery", Images], ["/admin/content/faqs", "FAQs", CircleQuestionMark], ["/admin/content/reviews", "Reviews", Quote], ["/admin/seo", "SEO", BadgeInfo]] },
  { name: "Owner", owner: true, items: [["/admin/site", "Site content", PanelsTopLeft], ["/admin/team", "Team", UsersRound]] },
] as const;

const dock = [["/admin", "Dashboard", LayoutDashboard], ["/admin/queries", "Queries", Inbox], ["/admin/content/rooms", "Rooms", BedDouble], ["/admin/content/packages", "Packages", Package], ["/admin/content/posts", "Blogs", BookOpen], ["/admin/gallery", "Gallery", Images]] as const;
type Next = { id: number; name: string; phone: string; about: string };

export function Shell({ children, owner, name, fresh, next }: { children: React.ReactNode; owner: boolean; name: string; fresh: number; next?: Next }) {
  const path = usePathname(), [open, setOpen] = useState(false), [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { setDark(document.documentElement.dataset.theme !== "light"); }, []);
  const flip = () => {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("danfe-theme", theme); } catch {}
    setDark(!dark);
  };
  const here = (href: string) => (href === "/admin" ? path === href : path.startsWith(href));
  return (
    <div className="shell">
      <aside className={open ? "side glass open" : "side glass"}>
        <Link className="brand" href="/admin"><img src="/danfe/mark.webp" alt="" width={32} height={32} /><span>Hotel Danfe</span></Link>
        <nav aria-label="Admin">
          {groups.filter((g) => owner || !("owner" in g)).map((g) => (
            <div key={g.name}><p>{g.name}</p>{g.items.map(([href, label, Icon]) => (
              <Link key={href} href={href} aria-current={here(href) ? "page" : undefined}><Icon size={18} strokeWidth={1.5} aria-hidden /><span className="label">{label}</span>{href === "/admin/queries" && fresh > 0 && <span className="count">{fresh}<span className="sr"> new</span></span>}</Link>
            ))}</div>
          ))}
        </nav>
      </aside>
      <div className="main glass" id="window">
        <header className="bar">
          <button className="icon only-small" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu"><Menu size={18} strokeWidth={1.5} /></button>
          <form action="/admin/queries" role="search"><Search size={18} strokeWidth={1.5} aria-hidden /><input name="q" type="search" placeholder="Search queries" aria-label="Search queries" /></form>
          <a className="icon" href="/" target="_blank" aria-label="Open the website"><ExternalLink size={18} strokeWidth={1.5} /></a>
          <button className="icon" onClick={flip} aria-label={dark ? "Use the light theme" : "Use the dark theme"}>{dark ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}</button>
          <Link className="who" href="/admin/account"><UserRound size={18} strokeWidth={1.5} aria-hidden /><span>{name}</span></Link>
          <form action={logOut}><button className="icon" aria-label="Sign out"><LogOut size={18} strokeWidth={1.5} /></button></form>
        </header>
        <main>{children}</main>
      </div>
      <nav className="dock glass" aria-label="Shortcuts">
        {dock.map(([href, label, Icon], i) => <Link key={href} className={`face face${i}`} href={href} title={label} aria-label={label} aria-current={here(href) ? "page" : undefined}><Icon size={20} strokeWidth={1.5} aria-hidden />{href === "/admin/queries" && fresh > 0 && <span className="count" aria-hidden="true">{fresh}</span>}</Link>)}
        {next && <div className="next"><a className="face call" href={`tel:${next.phone.replace(/[^+\d]/g, "")}`} aria-label={`Call ${next.name}`}><Phone size={18} strokeWidth={1.5} aria-hidden /></a><Link href={`/admin/queries/${next.id}`}><strong>{next.name}</strong><small>{next.about}</small></Link></div>}
      </nav>
      {open && <button className="shade" aria-label="Close menu" onClick={() => setOpen(false)} />}
    </div>
  );
}
