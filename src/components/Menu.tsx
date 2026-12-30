"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const pages = [["/rooms", "Rooms"], ["/packages", "Packages"], ["/gallery", "Gallery"], ["/experiences", "Dining and nearby"], ["/blog", "Blog"], ["/about", "About"], ["/faqs", "FAQs"]];

export function Menu({ extras }: { extras: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <>
      <button className="menu-button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="menu" className={open ? "menu open" : "menu"} aria-label="Main">
        {pages.filter(([href]) => extras || href !== "/experiences").map(([href, name]) => (
          <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>{name}</Link>
        ))}
        <Link className="button" href="/contact">Send an enquiry</Link>
      </nav>
    </>
  );
}
