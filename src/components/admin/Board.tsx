"use client";
import { ArrowDownRight, GripVertical, Plus, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { saveBoard } from "@/app/admin/(in)/actions";

export type Card = { id: string; title: string; w: number; h: number; body: ReactNode; tone?: "copper" | "sky" | "teal" | "amber" | "night"; shown?: boolean };
/** Follows the pointer until it is let go. On the window, because a card that changes place would lose a captured pointer. */
function follow(go: (e: PointerEvent) => void, end = () => {}) {
  const stop = new AbortController(), { signal } = stop;
  const done = () => { stop.abort(); end(); };
  addEventListener("pointermove", go, { signal });
  addEventListener("pointerup", done, { signal });
  addEventListener("pointercancel", done, { signal });
}
type Spot = { id: string; w: number; h: number };
const MIN = 3, COLS = 12;
const write = (l: Spot[]) => l.map((s) => `${s.id}:${s.w}:${s.h}`).join(";");
function read(saved: string, cards: Card[]): Spot[] {
  if (!saved) return cards.filter((c) => c.shown !== false).map(({ id, w, h }) => ({ id, w, h }));
  const known = new Set(cards.map((c) => c.id));
  return saved.split(";").map((s) => s.split(":")).filter(([id]) => known.has(id)).map(([id, w, h]) => ({ id, w: Math.min(COLS, Math.max(MIN, +w || MIN)), h: Math.min(6, Math.max(1, +h || 1)) }));
}

/** A dashboard of cards that can be moved, resized, removed and added. The layout is saved for each person. */
export function Board({ cards, saved, children }: { cards: Card[]; saved: string; children?: ReactNode }) {
  const [spots, setSpots] = useState(() => read(saved, cards)), [moving, setMoving] = useState(""), [adding, setAdding] = useState(false);
  const grid = useRef<HTMLDivElement>(null), first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => void saveBoard(write(spots) || "none"), 700);
    return () => clearTimeout(t);
  }, [spots]);

  const move = (id: string, to: number) => setSpots((l) => {
    const from = l.findIndex((s) => s.id === id);
    if (from < 0 || to < 0 || to >= l.length || from === to) return l;
    const next = [...l];
    next.splice(to, 0, ...next.splice(from, 1));
    return next;
  });
  const size = (id: string, w: number, h: number) => setSpots((l) => l.map((s) => (s.id === id ? { ...s, w: Math.min(COLS, Math.max(MIN, w)), h: Math.min(6, Math.max(1, h)) } : s)));

  const drag = (id: string) => (e: React.PointerEvent) => {
    e.preventDefault();
    setMoving(id);
    let last = "";
    const go = (m: PointerEvent) => {
      const over = document.elementsFromPoint(m.clientX, m.clientY).map((n) => (n as HTMLElement).closest<HTMLElement>("[data-card]")?.dataset.card).find(Boolean);
      // Swap once per card entered, or two cards of different sizes would swap back and forth.
      if (over && over !== id && over !== last) setSpots((l) => { const next = [...l], from = l.findIndex((s) => s.id === id), to = l.findIndex((s) => s.id === over); next.splice(to, 0, ...next.splice(from, 1)); return next; });
      last = over ?? "";
    };
    follow(go, () => setMoving(""));
  };
  const stretch = (spot: Spot) => (e: React.PointerEvent) => {
    e.preventDefault();
    const x = e.clientX, y = e.clientY, column = (grid.current!.clientWidth + 16) / COLS;
    follow((m) => size(spot.id, spot.w + Math.round((m.clientX - x) / column), spot.h + Math.round((m.clientY - y) / 164)));
  };
  const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const hidden = cards.filter((c) => !spots.some((s) => s.id === c.id));

  return (
    <>
      <div className="head"><h1>Dashboard</h1>
        <div className="buttons">
          {children}
          <button className="button plain" onClick={() => setSpots(read("", cards))}>Reset layout</button>
          <button className="button" onClick={() => setAdding(!adding)} aria-expanded={adding}><Plus size={18} strokeWidth={1.5} aria-hidden />Add card</button>
        </div>
      </div>
      {adding && (
        <div className="glass panel tray">{hidden.length === 0 ? <p>Every card is already on the board.</p> : hidden.map((c) => <button key={c.id} className="button plain" onClick={() => setSpots((l) => [...l, { id: c.id, w: c.w, h: c.h }])}>{c.title}</button>)}</div>
      )}
      <div className="board" ref={grid}>
        {spots.map((s, i) => {
          const card = cards.find((c) => c.id === s.id)!;
          return (
            <section key={s.id} data-card={s.id} className={`glass card ${card.tone ?? ""} ${moving === s.id ? "moving" : ""}`} style={{ "--w": s.w, "--h": s.h } as React.CSSProperties} aria-label={card.title}>
              <header>
                <button className="grip" aria-label={`Move ${card.title}. Use the arrow keys`} onPointerDown={drag(s.id)} onKeyDown={(e) => { const a = arrows[e.key]; if (a) { e.preventDefault(); move(s.id, i + a[0] + a[1]); } }}><GripVertical size={16} strokeWidth={1.5} /></button>
                <h2>{card.title}</h2>
                <button className="grip" aria-label={`Remove ${card.title}`} onClick={() => setSpots((l) => l.filter((x) => x.id !== s.id))}><X size={16} strokeWidth={1.5} /></button>
              </header>
              <div className="card-body">{card.body}</div>
              <button className="grip corner" aria-label={`Resize ${card.title}. Use the arrow keys`} onPointerDown={stretch(s)} onKeyDown={(e) => { const a = arrows[e.key]; if (a) { e.preventDefault(); size(s.id, s.w + a[0], s.h + a[1]); } }}><ArrowDownRight size={14} strokeWidth={1.5} /></button>
            </section>
          );
        })}
      </div>
    </>
  );
}
