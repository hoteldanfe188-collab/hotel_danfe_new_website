"use client";
import { useState } from "react";
export type Point = { label: string; value: number };
const nice = (n: number) => { const p = 10 ** Math.floor(Math.log10(Math.max(1, n))); return Math.max(4, [1, 2, 4, 5, 10].map((k) => k * p).find((k) => k >= n)!); };

/** A smooth curve that never rises above or falls below its own points. */
function curve(ps: [number, number][]) {
  const slope = ps.slice(1).map((p, i) => (p[1] - ps[i][1]) / (p[0] - ps[i][0]));
  const lean = ps.map((_, i) => { const a = slope[i - 1], b = slope[i]; return a === undefined || b === undefined ? (a ?? b ?? 0) : a * b <= 0 ? 0 : (2 * a * b) / (a + b); });
  return ps.map((p, i) => { if (!i) return `M${p[0]} ${p[1]}`; const q = ps[i - 1], h = (p[0] - q[0]) / 3; return `C${q[0] + h} ${q[1] + lean[i - 1] * h} ${p[0] - h} ${p[1] - lean[i] * h} ${p[0]} ${p[1]}`; }).join("");
}
/** One series over time, as columns or as a line, with the period before as a dashed line. Point at it, or use the arrow keys, to read a day. */
export function Series({ points, unit, line, before }: { points: Point[]; unit: [string, string]; line?: boolean; before?: number[] }) {
  const [at, setAt] = useState<number | null>(null);
  const top = nice(Math.max(...points.map((p) => p.value), ...(before ?? []))), n = points.length;
  const x = (i: number) => ((i + 0.5) / n) * 100, y = (v: number) => 100 - (v / top) * 100;
  const say = (p: Point) => `${p.value.toLocaleString("en")} ${p.value === 1 ? unit[0] : unit[1]}`;
  const path = curve(points.map((p, i) => [x(i), y(p.value)]));
  return (
    <div className="series">
      <div className="axis" aria-hidden="true"><span>{top}</span><span>{top / 2}</span><span>0</span></div>
      <div className="plot" tabIndex={0} role="img" aria-label={`Chart of ${unit[1]}. ${points.map((p) => `${p.label}: ${p.value}`).join(", ")}`}
        onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setAt(Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - b.left) / b.width) * n)))); }}
        onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); setAt((a) => Math.min(n - 1, Math.max(0, (a ?? n) + (e.key === "ArrowRight" ? 1 : -1)))); } }}>
        {line ? (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{before && <path className="line then" d={curve(before.map((v, i) => [x(i), y(v)]))} vectorEffect="non-scaling-stroke" />}<path className="area" d={`${path}L${x(n - 1)} 100L${x(0)} 100Z`} /><path className="line" d={path} vectorEffect="non-scaling-stroke" /></svg>
        ) : <div className="columns" aria-hidden="true">{points.map((p, i) => <i key={i} className={at === i ? "on" : undefined}><b style={{ height: `${(p.value / top) * 100}%` }} /></i>)}</div>}
        {at !== null && <><span className="cross" style={{ left: `${x(at)}%` }} />{line && <span className="dot" style={{ left: `${x(at)}%`, top: `${y(points[at].value)}%` }} />}
          <span className="tip" style={at > n / 2 ? { right: `${100 - x(at) + 1}%` } : { left: `${x(at) + 1}%` }}><strong>{say(points[at])}</strong>{points[at].label}{before && <span>Before: {before[at].toLocaleString("en")}</span>}</span></>}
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
/** Shares of a whole. Every part is named with its figure beside the ring. */
export function Ring({ rows, empty, word }: { rows: Point[]; empty: string; word: string }) {
  const total = rows.reduce((a, r) => a + r.value, 0);
  if (!total) return <p className="soft">{empty}</p>;
  const parts = rows.map((r, i) => ({ share: (r.value / total) * 100, start: (rows.slice(0, i).reduce((a, x) => a + x.value, 0) / total) * 100 }));
  const gap = parts.filter((p) => p.share > 0).length > 1 ? 2 : 0;
  return (
    <div className="ring">
      <div className="wheel"><svg viewBox="0 0 100 100" aria-hidden="true">{parts.map((p, i) => p.share > 0 && <circle key={i} className={`part${i}`} cx={50} cy={50} r={40} pathLength={100} strokeDasharray={`${Math.max(1, p.share - gap)} 100`} strokeDashoffset={-p.start} />)}</svg><p><strong>{total.toLocaleString("en")}</strong>{word}</p></div>
      <ul>{rows.map((r, i) => <li key={r.label}><i className={`part${i}`} aria-hidden="true" />{r.label}<strong>{r.value.toLocaleString("en")}</strong></li>)}</ul>
    </div>
  );
}
