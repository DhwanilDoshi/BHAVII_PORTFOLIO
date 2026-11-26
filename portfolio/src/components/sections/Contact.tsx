"use client";

import { useState } from "react";
import { person } from "@/content/site";
import { LineReveal } from "@/components/ui/motion";
import { Board, Sticker, Swatch } from "@/components/ui/Board";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  };

  return (
    <section id="contact" data-scene="contact" className="relative flex min-h-[100svh] flex-col justify-between px-5 pb-8 pt-32 text-ink md:px-10">
      <Board>
        <Sticker x={30} y={52} r={-6} desktopOnly>say hi ✉</Sticker>
        <Swatch x={64} y={56} r={6} color="#EB750A" label="#EB750A" desktopOnly />
      </Board>
      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
        <LineReveal as="h2" lines={["let's", "create"]} className="display text-[clamp(4.5rem,13vw,12rem)]" />
        <LineReveal
          lines={[<span key="t" className="sass text-orange">the future.</span>]}
          className="text-[clamp(3rem,9vw,8.5rem)] leading-none md:mt-[12vh] md:text-right"
        />
      </div>

      <div className="grid gap-10 md:grid-cols-3 md:items-end">
        <div>
          <p className="eyebrow mb-3 text-muted">say hi</p>
          <button type="button" onClick={copy} className="ulink text-left text-[clamp(1.2rem,2vw,1.6rem)] font-semibold">
            {person.email} <span className="arr">{copied ? "✓" : "↗"}</span>
          </button>
          <p className="mt-2 text-[12px] text-muted" role="status">
            {copied ? "copied to clipboard" : "click to copy"}
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-8 gap-y-3 text-lg md:justify-center">
          <li>
            <a href={person.behance} target="_blank" rel="noreferrer" className="ulink">
              behance <span className="arr">↗</span>
            </a>
          </li>
          <li>
            <a href={person.instagram} target="_blank" rel="noreferrer" className="ulink">
              instagram <span className="arr">↗</span>
            </a>
          </li>
        </ul>
        <p className="text-[14px] text-muted md:text-right">
          my studio:{" "}
          <a href={person.studio.url} target="_blank" rel="noreferrer" className="ulink text-ink">
            {person.studio.name} <span className="arr">↗</span>
          </a>
        </p>
      </div>

      <footer className="mt-16 flex flex-col justify-between gap-2 border-t border-ink/10 pt-6 text-[12px] text-muted md:flex-row">
        <span>© 2026 {person.name}</span>
        <span className="sass text-[15px]">{person.tagline}</span>
      </footer>
    </section>
  );
}
