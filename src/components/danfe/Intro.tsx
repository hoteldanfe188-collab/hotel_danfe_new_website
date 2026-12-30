"use client";
import { useEffect, useRef } from "react";
import { KEY } from "./Intro.script";
import { createBird, loadParts, PICTURE } from "./flight";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 3;

export function Intro() {
  const canvas = useRef<HTMLCanvasElement>(null), curtain = useRef<HTMLDivElement>(null), stop = useRef(() => {});

  useEffect(() => {
    const root = document.documentElement, mode = root.dataset.intro;
    if (!mode) return;
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    let frame = 0, over = false;
    const events = ["wheel", "touchmove", "keydown"] as const;
    const finish = () => {
      if (over) return;
      over = true;
      cancelAnimationFrame(frame);
      events.forEach((e) => removeEventListener(e, finish));
      root.dataset.intro = "leaving";
      setTimeout(() => delete root.dataset.intro, 350);
    };
    stop.current = finish;
    // Scrolling or typing means the visitor wants the page, so the intro gets out of the way.
    events.forEach((e) => addEventListener(e, finish, { passive: true }));
    if (mode === "fade") { const t = setTimeout(finish, 500); return () => { clearTimeout(t); finish(); }; }

    const began = performance.now();
    const giveUp = setTimeout(finish, 1800); // slow connection: show the page instead of waiting for pictures
    loadParts().then((parts) => {
      clearTimeout(giveUp);
      if (over || !canvas.current) return;
      const phone = innerWidth < 700;
      const sheet = canvas.current, pen = sheet.getContext("2d")!;
      const dpr = phone ? 1 : Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
      sheet.width = W * dpr; sheet.height = H * dpr;
      const bird = createBird(parts, phone ? 12 : 22);
      const perch = document.querySelector("[data-perch]")?.getBoundingClientRect();
      const cross = phone ? 1000 : 1350, back = phone ? 1000 : 1500;
      const wait = Math.max(0, 450 - (performance.now() - began));
      const start = performance.now() + wait;
      const big = Math.min(W * 0.95, H * 0.62);
      // Where the middle of the bird sits inside the picture once it is perched.
      const home = perch && { size: perch.width, x: perch.left + (perch.width * 700) / PICTURE.w, y: perch.top + (perch.height * 820) / PICTURE.h };

      const draw = (now: number) => {
        const t = now - start;
        frame = requestAnimationFrame(draw);
        if (t < 0) return;
        pen.setTransform(dpr, 0, 0, dpr, 0, 0);
        pen.clearRect(0, 0, W, H);
        if (t < cross) {
          // First pass: in from the top left, across the screen, pulling the loading screen away.
          const k = t / cross, x = mix(-big * 0.5, W + big * 0.6, k);
          const y = mix(-H * 0.12, H * 0.5, Math.sin(k * Math.PI * 0.62));
          bird(pen, { x, y, size: big, mirror: true, tilt: mix(-0.35, 0.18, inOut(k)), beat: t / 58, power: 1, land: 0 });
          if (curtain.current) curtain.current.style.clipPath = `inset(0 0 0 ${Math.max(0, x)}px)`;
          return;
        }
        if (curtain.current) curtain.current.style.visibility = "hidden";
        root.dataset.intro = "landing";
        if (!home || home.y > H * 1.2) return finish();
        // Second pass: back from the right, slowing down onto the branch.
        const k = clamp((t - cross) / back), go = out(clamp(k / 0.86));
        bird(pen, {
          x: mix(W + home.size * 0.8, home.x, go), y: mix(home.y - H * 0.34, home.y, inOut(clamp(k / 0.86))),
          size: mix(home.size * 1.12, home.size, go), tilt: 0.45 * Math.sin(clamp(k / 0.9) * Math.PI) * k,
          beat: 4 + t / mix(62, 48, k), power: mix(1, 0.75, k), land: clamp((k - 0.66) / 0.34),
        });
        if (k >= 1) finish();
      };
      frame = requestAnimationFrame(draw);
    }).catch(finish);
    return () => { clearTimeout(giveUp); finish(); };
  }, []);

  return (
    <div className="intro">
      <div className="curtain" ref={curtain}><p className="logo">Hotel Danfe</p></div>
      <canvas ref={canvas} aria-hidden="true" />
      <button className="skip-intro" onClick={() => stop.current()}>Skip intro</button>
    </div>
  );
}
