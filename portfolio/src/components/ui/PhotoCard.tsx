"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

/**
 * Her cut-out photo, combining picker 5 A + B + C:
 * pops in like a sticker with her doodle burst lines (C), tilts toward the mouse (A),
 * and an orange spotlight paints her where the cursor is (B).
 *
 * Performance: the white sticker edge, the shadow and the orange tint are baked into the two images
 * (public/img/bhavi-sticker.webp, bhavi-orange.webp), so moving the mouse only updates a transform and a clip mask.
 */
export default function PhotoCard() {
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const target = useRef({ x: 0.5, y: 0.4 });

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 85%" } });
      tl.fromTo(card.current, { scale: 0.7, rotate: -8, opacity: 0 }, { scale: 1, rotate: -2, opacity: 1, duration: 0.7, ease: "back.out(1.7)" })
        .fromTo(
          root.current!.querySelectorAll(".burst path"),
          { strokeDashoffset: 60 },
          { strokeDashoffset: 0, duration: 0.4, stagger: 0.07, ease: "power2.out" },
          "-=0.3",
        );
    },
    { scope: root },
  );

  // one style write per animation frame, however fast the pointer events arrive
  const apply = () => {
    frame.current = 0;
    const c = card.current;
    if (!c) return;
    const { x, y } = target.current;
    c.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
    c.style.setProperty("--ry", `${(x - 0.5) * 16}deg`);
    c.style.setProperty("--sx", `${x * 100}%`);
    c.style.setProperty("--sy", `${y * 100}%`);
  };

  const onEnter = () => gsap.to(card.current, { "--sr": "115px", duration: 0.35, ease: "power3.out", overwrite: "auto" });
  const onMove = (e: React.PointerEvent) => {
    const c = card.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    target.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    if (!frame.current) frame.current = requestAnimationFrame(apply);
  };
  const onLeave = () => {
    target.current = { x: 0.5, y: 0.4 };
    if (!frame.current) frame.current = requestAnimationFrame(apply);
    gsap.to(card.current, { "--sr": "0px", duration: 0.3, ease: "power2.in", overwrite: "auto" });
  };

  return (
    <div
      ref={root}
      className="relative mx-auto w-full max-w-[360px] [perspective:900px]"
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div
        ref={card}
        className="relative aspect-[3/4] rounded-[28px] bg-orange shadow-[0_30px_60px_-30px_rgba(120,50,0,0.6)] transition-transform duration-150 ease-out will-change-transform [transform-style:preserve-3d]"
        style={{ transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) rotate(-2deg)", "--sr": "0px" } as React.CSSProperties}
      >
        <span className="display absolute left-5 top-5 text-5xl text-cream">
          about
          <br />
          me.
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/img/bhavi-sticker.webp"
          alt="Bhavi Doshi"
          width={667}
          height={1240}
          decoding="async"
          className="absolute bottom-0 left-1/2 h-[99%] w-auto max-w-none -translate-x-1/2 [transform:translateZ(40px)]"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/img/bhavi-orange.webp"
          alt=""
          aria-hidden
          width={667}
          height={1240}
          decoding="async"
          className="pointer-events-none absolute bottom-0 left-1/2 h-[99%] w-auto max-w-none -translate-x-1/2 [transform:translateZ(41px)] [clip-path:circle(var(--sr,0px)_at_var(--sx,50%)_var(--sy,40%))]"
        />
        <div className="pointer-events-none absolute inset-0 rounded-[28px] bg-[radial-gradient(circle_at_var(--sx,50%)_var(--sy,30%),rgba(255,255,255,0.22),transparent_45%)]" />
      </div>
      <svg viewBox="0 0 100 100" className="burst absolute -right-8 top-6 w-20 overflow-visible" aria-hidden>
        {["M20 50 L45 5", "M45 60 L90 15", "M55 80 L98 62", "M60 100 L92 104"].map((d) => (
          <path key={d} d={d} stroke="var(--orange)" strokeWidth={9} strokeLinecap="round" fill="none" strokeDasharray={60} />
        ))}
      </svg>
    </div>
  );
}
