import { process, stats } from "@/content/site";
import { CountUp, LineReveal } from "@/components/ui/motion";
import { Board, Sticker } from "@/components/ui/Board";

const NOTES = ["#ffe7b8", "#fff3c4", "#ffd9b8", "#ffeccc"];
const TILT = [-2.5, 1.5, -1, 2];

export default function Boss() {
  return (
    <section id="boss" data-scene="boss" className="relative px-5 py-32 text-ink md:px-10">
      <Board>
        <Sticker x={58} y={8} r={6} tone="ink" desktopOnly>total boss energy</Sticker>
      </Board>
      <div className="md:max-w-[62%]">
        <p className="eyebrow mb-6 text-orange">the boss bit</p>
        <LineReveal
          as="h2"
          lines={["she doesn't just design.", <span key="s" className="sass normal-case text-orange">she runs the show.</span>]}
          className="display text-[clamp(2.8rem,6vw,5.6rem)]"
        />

        <ol className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((p, i) => (
            <li
              key={p.step}
              className="relative flex flex-col gap-3 p-6 shadow-[0_14px_22px_-12px_rgba(0,0,0,0.35)] transition-transform duration-300 hover:rotate-0 hover:scale-[1.03]"
              style={{ background: NOTES[i], rotate: `${TILT[i]}deg` }}
            >
              <span className="absolute left-1/2 -top-2 h-4 w-12 -translate-x-1/2 -rotate-3 bg-orange/70" />
              <span className="text-[13px] font-semibold text-orange">{String(i + 1).padStart(2, "0")}</span>
              <span className="display text-3xl">{p.step}</span>
              <span className="text-[14px] leading-relaxed text-muted">{p.text}</span>
            </li>
          ))}
        </ol>

        <dl className="mt-16 grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <CountUp value={s.value} suffix={s.suffix} className="display block text-[clamp(3.5rem,6vw,5.5rem)] tabular-nums text-orange" />
                <span className="mt-1 block text-[13px] text-muted">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
