import { person } from "@/content/site";
import { DecodeText, RotatingBadge } from "@/components/ui/motion";
import FloatingDoodles from "@/components/ui/FloatingDoodles";
import { Board, DoodlePiece, Sticker, Swatch } from "@/components/ui/Board";

export default function Hero() {
  return (
    <section id="hero" data-scene="hero" className="relative flex min-h-[100svh] items-end px-5 pb-12 pt-28 md:items-center md:px-10 md:pb-0">
      <FloatingDoodles className="hidden md:block md:right-auto md:w-[55%]" />
      <Board mode="load">
        <Swatch x={59} y={13} r={-8} color="#EB750A" label="#EB750A" desktopOnly />
        <Sticker x={85} y={15} r={7} desktopOnly>visual designer ✶</Sticker>
        <Sticker x={86} y={56} r={-6} tone="ink" desktopOnly>the future.</Sticker>
        <DoodlePiece x={87} y={72} r={4} src="/doodles/track-u.svg" w={130} desktopOnly />
      </Board>
      <div className="relative z-10 w-full md:max-w-[58%]">
        <p className="eyebrow mb-6 text-orange-deep">visual designer · founder, bhavii studio · ahmedabad</p>
        <h1 className="relative">
          <span className="display block text-[clamp(6rem,22vw,19rem)] text-ink">
            <DecodeText text={person.firstName} delay={2.1} />
          </span>
          <span className="sass absolute -bottom-2 right-0 text-[clamp(2.6rem,7vw,6rem)] leading-none text-orange md:right-[6%]">
            doshi
          </span>
        </h1>
        <p className="sass mt-8 text-[clamp(1.6rem,3vw,2.4rem)] leading-tight">
          <DecodeText text={person.tagline} delay={2.8} />
        </p>
        <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed text-muted">
          {person.meaning} scroll down, and i&apos;ll tell you the rest.
        </p>
        <p className="mt-6 hidden font-script text-5xl text-ink/80 md:block" aria-hidden>
          Bhavi
        </p>
      </div>

      <RotatingBadge className="absolute bottom-12 right-[36%] z-20 hidden w-32 text-ink md:grid" />
      <p className="eyebrow absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-muted md:block">scroll ↓</p>
    </section>
  );
}
