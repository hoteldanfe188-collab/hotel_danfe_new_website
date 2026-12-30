"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const pages = [["/rooms", "Rooms"], ["/gallery", "Gallery"], ["/about", "About"], ["/contact", "Contact"], ["/my-booking", "My booking"]];

export function Menu() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <>
      <button className="menu-button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="menu" className={open ? "menu open" : "menu"} aria-label="Main">
        {pages.map(([href, name]) => (
          <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>{name}</Link>
        ))}
        <Link className="button" href="/book">Book a room</Link>
      </nav>
    </>
  );
}
