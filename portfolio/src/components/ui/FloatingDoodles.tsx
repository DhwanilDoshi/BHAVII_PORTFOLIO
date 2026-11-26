"use client";

import { useEffect, useRef } from "react";

// Small hand-drawn marks in her orange that drift with the mouse at different depths (picker 8 B).
const MARKS = [
  { d: "M25 2 L30 20 L48 25 L30 30 L25 48 L20 30 L2 25 L20 20 Z", fill: true, w: 34, x: 6, y: 18, depth: 0.6 },
  { d: "M3 15 C 13 0, 23 30, 33 15 S 53 0, 63 15 S 73 28, 77 15", fill: false, w: 70, x: 44, y: 8, depth: 1.4 },
  { d: "M20 36 C 2 22, 4 6, 14 6 C 18 6, 20 10, 20 12 C 20 10, 22 6, 26 6 C 36 6, 38 22, 20 36Z", fill: false, w: 30, x: 4, y: 72, depth: 1.8 },
  { d: "M25 4 V14 M25 36 V46 M4 25 H14 M36 25 H46 M10 10 L17 17 M33 33 L40 40 M40 10 L33 17 M17 33 L10 40", fill: false, w: 34, x: 52, y: 80, depth: 1.1 },
  { d: "M25 2 L30 20 L48 25 L30 30 L25 48 L20 30 L2 25 L20 20 Z", fill: true, w: 18, x: 36, y: 62, depth: 2.2 },
];

export default function FloatingDoodles({ className = "" }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = [...el.querySelectorAll<SVGElement>("svg")];
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
    };
    const loop = (t: number) => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      items.forEach((it, i) => {
        const d = MARKS[i].depth;
        it.style.transform = `translate(${x * d * -46}px, ${y * d * -46 + Math.sin(t / 900 + i) * 6}px) rotate(${x * d * 18}deg)`;
      });
      raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
    };
  }, []);
  return (
    <div ref={root} aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      {MARKS.map((m, i) => (
        <svg
          key={i}
          viewBox={m.w > 60 ? "0 0 80 30" : "0 0 50 50"}
          style={{ left: `${m.x}%`, top: `${m.y}%`, width: m.w }}
          className="absolute overflow-visible"
        >
          <path
            d={m.d}
            fill={m.fill ? "var(--orange)" : "none"}
            stroke={m.fill ? "none" : "var(--orange)"}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        </svg>
      ))}
    </div>
  );
}
