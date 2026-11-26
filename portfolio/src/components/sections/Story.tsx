"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { story } from "@/content/site";
import { LineReveal } from "@/components/ui/motion";
import { Board, Note, Sticker } from "@/components/ui/Board";

// Where each story card is pinned on the board (desktop), alternating either side of the figure.
const PINS = [
  { x: 5, y: 21, r: -4 },
  { x: 69, y: 27, r: 3 },
  { x: 7, y: 44, r: 2 },
  { x: 67, y: 53, r: -3 },
  { x: 4, y: 68, r: -2 },
  { x: 68, y: 79, r: 4 },
];
const NOTE_TONES = ["#ffe7b8", "#fff3c4", "#ffd9b8", "#ffeccc", "#ffe0c2", "#fff0bf"];

/** Her journey as cards pinned around the figure, joined by an orange string that draws as you scroll. */
export default function Story() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const path = root.current!.querySelector<SVGPathElement>(".thread");
      if (!path || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const len = path.getTotalLength();
      gsap.fromTo(
        path,
        { strokeDasharray: len, strokeDashoffset: len },
        { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top 60%", end: "bottom 70%", scrub: 0.6 } },
      );
    },
    { scope: root },
  );

  // the string runs through the top-centre of each card
  const pts = PINS.map((p) => [p.x + 13, p.y + 1]);
  const d = pts
    .map(([x, y], i) => (i === 0 ? `M${x} ${y}` : `C${pts[i - 1][0]} ${pts[i - 1][1] + 9} ${x} ${y - 9} ${x} ${y}`))
    .join(" ");

  return (
    <section ref={root} id="story" data-scene="story" className="relative px-5 py-28 md:min-h-[230vh] md:px-10 md:py-0">
      <div className="relative z-10 md:max-w-[38%] md:pt-24">
        <p className="eyebrow mb-4 text-orange-deep">her story</p>
        <LineReveal
          as="h2"
          lines={["from gandhidham", <span key="f" className="sass normal-case text-orange">to the future.</span>]}
          className="display text-[clamp(3rem,5.6vw,5.6rem)]"
        />
      </div>

      {/* desktop: pinned cards around her */}
      <div className="absolute inset-0 hidden md:block">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <path className="thread" d={d} fill="none" stroke="var(--orange)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        </svg>
        <Board start="top 70%" end="bottom 85%">
          {story.map((beat, i) => (
            <Note key={beat.title} x={PINS[i].x} y={PINS[i].y} r={PINS[i].r} tone={NOTE_TONES[i]} w={300}>
              <p className="eyebrow text-orange-deep">
                {String(i + 1).padStart(2, "0")} · {beat.years}
              </p>
              <p className="sass mt-2 text-2xl leading-tight">{beat.place}</p>
              <p className="display mt-1 text-[1.9rem]">{beat.title}</p>
              <p className="mt-2 text-[13px] text-muted">{beat.detail}</p>
            </Note>
          ))}
          <Sticker x={40} y={93} r={-3} tone="ink">
            and the future is next ✶
          </Sticker>
        </Board>
      </div>

      {/* phones: the same cards as a simple stack */}
      <ol className="mt-12 space-y-5 md:hidden">
        {story.map((beat, i) => (
          <li
            key={beat.title}
            className="relative p-5 shadow-[0_14px_22px_-12px_rgba(0,0,0,0.35)]"
            style={{ background: NOTE_TONES[i], rotate: `${PINS[i].r / 2}deg` }}
          >
            <span className="absolute left-1/2 -top-2 h-4 w-12 -translate-x-1/2 -rotate-3 bg-orange/70" />
            <p className="eyebrow text-orange-deep">
              {String(i + 1).padStart(2, "0")} · {beat.years}
            </p>
            <p className="sass mt-2 text-2xl leading-tight">{beat.place}</p>
            <p className="display mt-1 text-3xl">{beat.title}</p>
            <p className="mt-2 text-[13px] text-muted">{beat.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
