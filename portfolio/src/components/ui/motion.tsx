"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Picker 6 B: each line rises from behind a mask when it scrolls into view. */
export function LineReveal({
  lines,
  className = "",
  lineClassName = "",
  stagger = 0.1,
  as = "div",
}: {
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  stagger?: number;
  as?: "div" | "h1" | "h2" | "h3" | "p";
}) {
  const ref = useRef<HTMLElement>(null);
  const Tag = as as React.ElementType;
  useGSAP(
    () => {
      if (reduced()) return;
      const inner = ref.current!.querySelectorAll(".line-mask > span");
      gsap.fromTo(
        inner,
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1,
          ease: "power4.out",
          stagger,
          scrollTrigger: { trigger: ref.current, start: "top 85%" },
        },
      );
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref} className={className}>
      {lines.map((l, i) => (
        <span key={i} className={`line-mask ${lineClassName}`}>
          <span>{l}</span>
        </span>
      ))}
    </Tag>
  );
}

const GLYPHS = "abcdefghijklmnopqrstuvwxyz#%&*+=<>/0123456789";

/** Picker 3 B: text scrambles like code and resolves into the word. Writes to the DOM directly, no re-renders. */
export function DecodeText({ text, delay = 0, className = "" }: { text: string; delay?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const scramble = (frame: number, total: number) => {
      let s = "";
      for (let i = 0; i < text.length; i++) {
        if (text[i] === " ") s += " ";
        else s += frame / total > i / text.length ? text[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      return s;
    };
    el.textContent = scramble(0, 1);
    let frame = 0;
    let iv = 0;
    const total = 26;
    const startId = window.setTimeout(() => {
      iv = window.setInterval(() => {
        frame++;
        el.textContent = frame >= total ? text : scramble(frame, total);
        if (frame >= total) window.clearInterval(iv);
      }, 45);
    }, delay * 1000);
    return () => {
      window.clearTimeout(startId);
      window.clearInterval(iv);
      el.textContent = text;
    };
  }, [text, delay]);
  return (
    <span className={className} aria-label={text}>
      <span ref={ref} aria-hidden>
        {text}
      </span>
    </span>
  );
}

/** Picker 10 A: numbers race up from zero when they come into view. */
export function CountUp({ value, suffix = "", className = "" }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      const el = ref.current!;
      if (reduced()) {
        el.textContent = value + suffix;
        return;
      }
      const o = { v: 0 };
      gsap.to(o, {
        v: value,
        duration: 1.8,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%" },
        onUpdate: () => {
          el.textContent = Math.round(o.v) + (o.v >= value ? suffix : "");
        },
      });
    },
    { scope: ref },
  );
  return (
    <span ref={ref} className={className}>
      {value + suffix}
    </span>
  );
}

/** Her real line art from the PDF, wiped in with a diagonal "drawing" reveal (picker 8 A). */
export function Doodle({ src, className = "", alt = "" }: { src: string; className?: string; alt?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  useGSAP(
    () => {
      const el = ref.current!;
      if (reduced()) return;
      const o = { p: 100 };
      const apply = () => {
        el.style.setProperty("mask-position", `${o.p}% 0`);
        el.style.setProperty("-webkit-mask-position", `${o.p}% 0`);
      };
      apply();
      gsap.to(o, {
        p: 0,
        duration: 2.2,
        ease: "power2.inOut",
        scrollTrigger: { trigger: el, start: "top 80%" },
        onUpdate: apply,
      });
    },
    { scope: ref },
  );
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src} alt={alt} className={`doodle-reveal ${className}`} loading="lazy" />;
}

/** Rotating circular "open for projects" badge from the editorial reference. */
export function RotatingBadge({ text = "open for projects ✶ open for projects ✶ ", className = "" }: { text?: string; className?: string }) {
  return (
    <div className={`grid aspect-square place-items-center ${className}`}>
      <svg viewBox="0 0 200 200" className="spin-slow absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <path id="badge-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text className="fill-current text-[19px] font-semibold uppercase tracking-[0.32em]">
          <textPath href="#badge-circle">{text}</textPath>
        </text>
      </svg>
      <span className="text-3xl text-orange" aria-hidden>
        ✶
      </span>
      <span className="sr-only">Open for projects</span>
    </div>
  );
}
