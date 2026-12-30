"use client";
import { useState } from "react";
export type Point = { label: string; value: number };
const nice = (n: number) => { const p = 10 ** Math.floor(Math.log10(Math.max(1, n))); return Math.max(4, [1, 2, 4, 5, 10].map((k) => k * p).find((k) => k >= n)!); };

/** One series over time, as columns or as a line. Point at it, or use the arrow keys, to read a day. */
export function Series({ points, unit, line }: { points: Point[]; unit: [string, string]; line?: boolean }) {
  const [at, setAt] = useState<number | null>(null);
  const top = nice(Math.max(...points.map((p) => p.value))), n = points.length;
  const x = (i: number) => ((i + 0.5) / n) * 100, y = (v: number) => 100 - (v / top) * 100;
  const say = (p: Point) => `${p.value.toLocaleString("en")} ${p.value === 1 ? unit[0] : unit[1]}`;
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i)} ${y(p.value)}`).join("");
  return (
    <div className="series">
      <div className="axis" aria-hidden="true"><span>{top}</span><span>{top / 2}</span><span>0</span></div>
      <div className="plot" tabIndex={0} role="img" aria-label={`Chart of ${unit[1]}. ${points.map((p) => `${p.label}: ${p.value}`).join(", ")}`}
        onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setAt(Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - b.left) / b.width) * n)))); }}
        onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); setAt((a) => Math.min(n - 1, Math.max(0, (a ?? n) + (e.key === "ArrowRight" ? 1 : -1)))); } }}>
        {line ? (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path className="area" d={`${path}L${x(n - 1)} 100L${x(0)} 100Z`} /><path className="line" d={path} vectorEffect="non-scaling-stroke" /></svg>
        ) : <div className="columns" aria-hidden="true">{points.map((p, i) => <i key={i} className={at === i ? "on" : undefined}><b style={{ height: `${(p.value / top) * 100}%` }} /></i>)}</div>}
        {at !== null && <><span className="cross" style={{ left: `${x(at)}%` }} />{line && <span className="dot" style={{ left: `${x(at)}%`, top: `${y(points[at].value)}%` }} />}
          <span className="tip" style={at > n / 2 ? { right: `${100 - x(at) + 1}%` } : { left: `${x(at) + 1}%` }}><strong>{say(points[at])}</strong>{points[at].label}</span></>}
      </div>
      <div className="days" aria-hidden="true"><span>{points[0].label}</span><span>{points[n - 1].label}</span></div>
    </div>
  );
}
/** A ranked list. The figure is written out, so the bar only helps to compare. */
export function Ranked({ rows, empty }: { rows: (Point & { href?: string })[]; empty: string }) {
  if (!rows.some((r) => r.value > 0)) return <p className="soft">{empty}</p>;
  const top = Math.max(...rows.map((r) => r.value));
  return <ul className="ranked">{rows.map((r) => <li key={r.label}>{r.href ? <a href={r.href}>{r.label}</a> : <span>{r.label}</span>}<strong>{r.value.toLocaleString("en")}</strong><i aria-hidden="true"><b style={{ width: `${(r.value / top) * 100}%` }} /></i></li>)}</ul>;
}
