"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis } from "@/components/providers/SmoothScroll";

const MIN_MS = 1900;
const MAX_MS = 12000; // never hold visitors longer than this, even on a slow connection

/** Picker 11 B + C: her avatar peeks up over orange stripes, then the stripes peel away. */
export default function Loader({ ready: sceneReady }: { ready: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const ready = sceneReady || timedOut;
  useEffect(() => {
    const id = window.setTimeout(() => setTimedOut(true), MAX_MS);
    return () => window.clearTimeout(id);
  }, []);
  const start = useRef(0);

  useEffect(() => {
    start.current = performance.now();
    document.documentElement.style.overflow = "hidden";
    getLenis()?.stop();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && root.current) {
      gsap.fromTo(root.current.querySelector(".peek"), { yPercent: 100 }, { yPercent: 0, duration: 0.9, delay: 0.25, ease: "back.out(1.6)" });
      gsap.fromTo(root.current.querySelector(".hold"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.7 });
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (!ready || gone) return;
    const wait = Math.max(0, MIN_MS - (performance.now() - start.current));
    const id = window.setTimeout(() => {
      const el = root.current;
      const finish = () => {
        document.documentElement.style.overflow = "";
        getLenis()?.start();
        setGone(true);
        requestAnimationFrame(() => ScrollTrigger.refresh());
      };
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
      const tl = gsap.timeline({ onComplete: finish });
      tl.to(el.querySelector(".hold"), { opacity: 0, duration: 0.2 })
        .to(el.querySelector(".peek"), { yPercent: 110, duration: 0.45, ease: "power3.in" }, "<")
        .to(el.querySelectorAll(".stripe"), { scaleY: 0, duration: 0.6, ease: "power4.inOut", stagger: 0.07 }, "-=0.1");
    }, wait);
    return () => window.clearTimeout(id);
  }, [ready, gone]);

  if (gone) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[100]" role="status" aria-label="Loading">
      <div className="absolute inset-0 flex">
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} className="stripe h-full flex-1 origin-top bg-orange" />
        ))}
      </div>
      <p className="hold sass absolute inset-x-0 top-[22%] text-center text-3xl text-cream md:text-4xl">
        hold on, getting ready…
      </p>
      <div className="peek absolute bottom-0 left-1/2 w-[min(78vw,520px)] -translate-x-1/2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/avatar.png" alt="" className="block w-full" />
      </div>
    </div>
  );
}
