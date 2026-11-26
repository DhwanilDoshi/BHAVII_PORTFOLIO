import Link from "next/link";
import Image from "next/image";
import { projects } from "@/content/site";
import { Doodle, LineReveal } from "@/components/ui/motion";

/** Picker 7 B: project cards stack on top of each other as you scroll. */
export default function Work() {
  return (
    <section id="work" data-scene="work" className="relative px-5 py-32 text-ink md:px-10">
      <div className="mb-16 md:max-w-[60%]">
        <p className="eyebrow mb-6 text-orange">selected work</p>
        <LineReveal
          as="h2"
          lines={["things i've made", <span key="w" className="sass normal-case text-orange">look good & work well.</span>]}
          className="display text-[clamp(2.8rem,6vw,5.6rem)]"
        />
      </div>

      <ol className="relative md:mr-[18%]">
        {projects.map((p, i) => (
          <li
            key={p.slug}
            className="sticky mb-[8vh]"
            style={{ top: `calc(10vh + ${i * 18}px)`, rotate: `${i % 2 ? 0.8 : -0.8}deg` }}
          >
            <span aria-hidden className="absolute left-1/2 -top-3 z-10 h-6 w-24 -translate-x-1/2 -rotate-2 bg-orange/70" />
            <article className="grid min-h-[72vh] overflow-hidden rounded-[28px] border border-ink/10 bg-paper text-ink shadow-[0_-20px_50px_-30px_rgba(0,0,0,0.8)] md:grid-cols-2">
              <div className="relative flex flex-col justify-between gap-8 p-7 md:p-10">
                <Doodle src={p.doodle} className="pointer-events-none absolute -right-6 top-6 w-[55%] opacity-90" />
                <div className="relative">
                  <p className="eyebrow text-orange-deep">
                    {String(i + 1).padStart(2, "0")} · {p.kind}
                  </p>
                  <h3 className="display mt-4 text-[clamp(3rem,6vw,5.5rem)]">{p.name}</h3>
                  <p className="sass mt-2 text-2xl text-orange">{p.discipline}</p>
                </div>
                <div className="relative">
                  <p className="max-w-[40ch] text-[15px] leading-relaxed text-muted">{p.summary}</p>
                  <Link href={`/work/${p.slug}`} className="ulink mt-6 text-lg font-semibold">
                    view project <span className="arr">↗</span>
                  </Link>
                </div>
              </div>
              <div className="relative min-h-[40vh]">
                <Image
                  src={p.images[0]}
                  alt={`${p.name}, ${p.discipline}`}
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className="object-cover"
                />
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
