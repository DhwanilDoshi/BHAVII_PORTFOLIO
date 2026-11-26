"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { director, setScene, SCENES, type SceneId } from "./director";
import Loader from "@/components/ui/Loader";
import { figure } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

const Scene = dynamic(() => import("./Scene"), { ssr: false });

/**
 * Fixed 3D canvas behind the page content,
 * plus the scroll logic that tells the figure which pose to take for each section.
 */
export default function Experience() {
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const applyMobile = () => {
      director.mobile = mq.matches;
      setScene(director.scene);
    };
    applyMobile();
    mq.addEventListener("change", applyMobile);

    // Measured live on every frame instead of with precomputed trigger positions, so late-loading
    // fonts, images and the loader can't leave the figure stuck in the wrong pose.
    const sections = SCENES.map((id) => ({ id, el: document.querySelector<HTMLElement>(`[data-scene="${id}"]`) })).filter(
      (s): s is { id: SceneId; el: HTMLElement } => !!s.el,
    );
    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

    const update = () => {
      const vh = window.innerHeight;
      const line = vh * 0.55;
      for (const s of sections) {
        const r = s.el.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) {
          if (director.scene !== s.id) setScene(s.id);
          if (s.id === "story") director.story = clamp01((line - r.top) / r.height);
          break;
        }
      }
    };
    gsap.ticker.add(update);

    // Positions of the section-level ScrollTriggers (line reveals, sweeps) also depend on late layout.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      mq.removeEventListener("change", applyMobile);
      gsap.ticker.remove(update);
      window.removeEventListener("load", refresh);
    };
  }, []);

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <Scene onReady={() => setSceneReady(true)} />
      </div>
      <Loader ready={sceneReady} />
      {process.env.NODE_ENV !== "production" && !figure.modelUrl && (
        <p className="pointer-events-none fixed bottom-3 left-3 z-50 rounded-full bg-ink/80 px-3 py-1 text-[10px] text-cream">
          stand-in figure · real model coming
        </p>
      )}
    </>
  );
}
