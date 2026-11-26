"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { person } from "@/content/site";

/** Picker 6 C: her three words sweep sideways in opposite directions as you scroll. */
export default function Personality() {
  const root = useRef<HTMLElement>(null);
  const [a, b, c] = person.personality;

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rows = gsap.utils.toArray<HTMLElement>(".sweep-row");
      rows.forEach((row, i) => {
        const dir = i % 2 ? 1 : -1;
        gsap.fromTo(
          row,
          { xPercent: dir * -18 },
          {
            xPercent: dir * 18,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  const rep = (w: string) => Array.from({ length: 4 }, () => w).join("  ·  ");

  return (
    <section
      ref={root}
      id="personality"
      data-scene="personality"
      aria-label={`In three words: ${a}, ${b}, ${c}`}
      className="relative flex min-h-[140vh] flex-col justify-center gap-2 overflow-hidden py-24"
    >
      <p className="eyebrow mb-6 px-5 text-orange-deep md:px-10">in three words</p>
      <div aria-hidden className="space-y-1 whitespace-nowrap">
        <div className="sweep-row display text-[clamp(5rem,15vw,14rem)] text-orange">{rep(a)}</div>
        <div className="sweep-row sass text-[clamp(5rem,15vw,14rem)] leading-[0.95] text-ink">{rep(b)}</div>
        <div className="sweep-row display text-outline text-[clamp(5rem,15vw,14rem)]">{rep(c)}</div>
      </div>
    </section>
  );
}
