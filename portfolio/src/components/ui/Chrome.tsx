"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis } from "@/components/providers/SmoothScroll";

const DOTS = [
  { id: "hero", label: "hello" },
  { id: "about", label: "about" },
  { id: "story", label: "story" },
  { id: "skills", label: "skills" },
  { id: "work", label: "work" },
  { id: "brands", label: "brands" },
  { id: "contact", label: "contact" },
];

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(el, { offset: 0 });
  else el.scrollIntoView({ behavior: "smooth" });
}

/** Fixed header: solid ink on the cream page (no blend modes — they force re-compositing over the 3D canvas). */
export function Header() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-5 text-ink md:px-10">
      <Link href="/" className="display pointer-events-auto text-2xl tracking-wide" aria-label="Bhavi Doshi, home">
        bhavi<span className="text-orange">.</span>
      </Link>
      <nav className="pointer-events-auto flex items-center gap-5 text-[13px] font-medium md:gap-8">
        {["about", "work", "contact"].map((id) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={(e) => {
              e.preventDefault();
              scrollToId(id);
            }}
            className="ulink"
          >
            {id}
          </a>
        ))}
      </nav>
    </header>
  );
}

/** Scroll progress dots on the right edge (from the cinematic reference). */
export function ProgressDots() {
  const [active, setActive] = useState("hero");
  useEffect(() => {
    const triggers = DOTS.map((d) => {
      const el = document.getElementById(d.id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: "top 50%",
        end: "bottom 50%",
        onToggle: (self) => self.isActive && setActive(d.id),
      });
    });
    return () => triggers.forEach((t) => t?.kill());
  }, []);
  return (
    <nav aria-label="Sections" className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 mix-blend-difference md:flex">
      {DOTS.map((d) => (
        <button
          key={d.id}
          type="button"
          onClick={() => scrollToId(d.id)}
          className="group flex items-center justify-end gap-2 text-white"
          aria-label={`Go to ${d.label}`}
          aria-current={active === d.id ? "true" : undefined}
        >
          <span className="text-[11px] opacity-0 transition-opacity group-hover:opacity-100">{d.label}</span>
          <span className={`block h-1.5 rounded-full bg-white transition-all ${active === d.id ? "w-6" : "w-1.5 opacity-60"}`} />
        </button>
      ))}
    </nav>
  );
}
