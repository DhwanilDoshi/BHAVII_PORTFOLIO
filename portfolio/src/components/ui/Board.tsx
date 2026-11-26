"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
 * "Her mood board" (picker round 3, option C).
 * Each section gets a Board: collage pieces (swatches, stickers, taped prints, her doodles) that fly in
 * from off-board and stick around the figure as the section scrolls into view.
 */

type Place = {
  /** left, as % of the section width */
  x: number;
  /** top, as % of the section height */
  y: number;
  /** resting rotation in degrees */
  r?: number;
  /** hide on phones to keep small screens tidy */
  desktopOnly?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function Board({
  children,
  mode = "scroll",
  start = "top 80%",
  end = "center 55%",
  className = "",
}: {
  children: React.ReactNode;
  /** "scroll" = scrubbed by the section's scroll; "load" = plays once after the loader */
  mode?: "scroll" | "load";
  start?: string;
  end?: string;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>("[data-board]", root.current);
      if (!items.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const from = (el: HTMLElement, i: number) => {
        const ang = ((i * 137 + 40) % 360) * (Math.PI / 180);
        const r = Number(el.dataset.r || 0);
        return { x: Math.cos(ang) * 520, y: Math.sin(ang) * 420, rotation: r * 5 + (i % 2 ? 40 : -40), scale: 1.5, opacity: 0 };
      };
      const tl = gsap.timeline(
        mode === "load"
          ? { delay: 2.4 }
          : { scrollTrigger: { trigger: root.current, start, end, scrub: 0.8 } },
      );
      items.forEach((el, i) => {
        tl.fromTo(
          el,
          from(el, i),
          { x: 0, y: 0, rotation: Number(el.dataset.r || 0), scale: 1, opacity: 1, duration: 1, ease: "back.out(1.3)" },
          i * (mode === "load" ? 0.12 : 0.35),
        );
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      {children}
    </div>
  );
}

function Piece({ x, y, r = 0, desktopOnly, className = "", children }: Place) {
  return (
    <div
      data-board
      data-r={r}
      className={`absolute ${desktopOnly ? "hidden md:block" : ""} ${className}`}
      style={{ left: `${x}%`, top: `${y}%`, transform: `rotate(${r}deg)` }}
    >
      {children}
    </div>
  );
}

/** Strip of masking tape */
export function Tape({ className = "" }: { className?: string }) {
  return <span className={`absolute left-1/2 -top-2 h-4 w-12 -translate-x-1/2 -rotate-3 bg-orange/70 ${className}`} />;
}

export function Swatch({ color, label, ...p }: Omit<Place, "children"> & { color: string; label: string }) {
  return (
    <Piece {...p}>
      <div className="w-[68px] bg-white p-1.5 pb-1 shadow-[0_8px_14px_-8px_rgba(0,0,0,0.35)]">
        <i className="block h-14 border border-black/5" style={{ background: color }} />
        <span className="mt-1 block font-mono text-[9px] text-ink">{label}</span>
      </div>
    </Piece>
  );
}

export function Sticker({ tone = "orange", children, ...p }: Place & { tone?: "orange" | "ink" | "cream" }) {
  const tones = {
    orange: "bg-orange text-white display",
    ink: "bg-ink text-cream sass text-[1.15em]",
    cream: "bg-paper text-ink display border border-ink/10",
  };
  return (
    <Piece {...p}>
      <span className={`inline-block whitespace-nowrap rounded-full px-4 py-1.5 text-[clamp(0.85rem,1.2vw,1.05rem)] shadow-[0_0_0_3px_#fff,0_10px_16px_-8px_rgba(0,0,0,0.35)] ${tones[tone]}`}>
        {children}
      </span>
    </Piece>
  );
}

export function Print({ src, caption, w = 120, ...p }: Omit<Place, "children"> & { src: string; caption?: string; w?: number }) {
  return (
    <Piece {...p}>
      <figure className="relative m-0 bg-white p-1.5 pb-6 shadow-[0_12px_20px_-10px_rgba(0,0,0,0.4)]" style={{ width: w }}>
        <Tape />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="block aspect-square w-full object-cover" loading="lazy" />
        {caption && <figcaption className="sass absolute inset-x-0 bottom-1 text-center text-[13px] text-ink">{caption}</figcaption>}
      </figure>
    </Piece>
  );
}

export function Note({ children, tone = "#ffe7b8", w = 200, ...p }: Place & { tone?: string; w?: number }) {
  return (
    <Piece {...p}>
      <div className="relative p-5 shadow-[0_14px_22px_-12px_rgba(0,0,0,0.35)]" style={{ width: w, background: tone }}>
        <Tape />
        {children}
      </div>
    </Piece>
  );
}

export function DoodlePiece({ src, w = 160, ...p }: Omit<Place, "children"> & { src: string; w?: number }) {
  return (
    <Piece {...p}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="block" style={{ width: w }} loading="lazy" />
    </Piece>
  );
}
