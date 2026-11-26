import { skills, tools } from "@/content/site";
import { Doodle, LineReveal } from "@/components/ui/motion";
import { Board, Print, Sticker, Swatch } from "@/components/ui/Board";

export default function Skills() {
  return (
    <section id="skills" data-scene="skills" className="relative overflow-hidden px-5 py-32 text-ink md:px-10">
      <Doodle src="/doodles/faces-in-focus.svg" className="pointer-events-none absolute -right-10 top-10 w-[46vw] max-w-[620px] opacity-70" />
      <Board>
        <Sticker x={4} y={10} r={-5} desktopOnly>end to end ✶</Sticker>
        <Print x={6} y={62} r={-6} src="/work/faces-in-focus/01.jpg" caption="faces in focus" w={130} desktopOnly />
        <Swatch x={28} y={80} r={5} color="#EB750A" label="#EB750A" desktopOnly />
      </Board>
      <div className="relative md:ml-[42%]">
        <p className="eyebrow mb-6 text-orange">what i do</p>
        <LineReveal
          as="h2"
          lines={["branding, social,", "content & design.", <span key="e" className="sass normal-case text-orange">end to end.</span>]}
          className="display text-[clamp(2.8rem,6vw,5.6rem)]"
        />
        <ul className="mt-14 flex flex-wrap gap-x-5 gap-y-1">
          {skills.map((s, i) => (
            <li key={s} className="display text-[clamp(1.8rem,3.4vw,3rem)] text-ink/90">
              {s}
              {i < skills.length - 1 && <span className="ml-5 text-orange">✶</span>}
            </li>
          ))}
        </ul>
        <p className="eyebrow mt-14 text-muted">tools of the trade</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {tools.map((t) => (
            <li key={t} className="rounded-md border border-ink/15 bg-paper px-4 py-2 text-[13px] text-ink/80 shadow-[0_6px_10px_-8px_rgba(0,0,0,0.4)] odd:-rotate-2 even:rotate-1">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
