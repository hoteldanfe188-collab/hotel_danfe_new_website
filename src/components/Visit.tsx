"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
export function Visit() {
  const path = usePathname();
  useEffect(() => { navigator.sendBeacon?.("/api/visit", path); }, [path]);
  return null;
}
