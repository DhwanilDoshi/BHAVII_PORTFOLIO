import { about } from "@/content/site";
import { LineReveal } from "@/components/ui/motion";
import PhotoCard from "@/components/ui/PhotoCard";
import { Board, DoodlePiece, Print, Sticker, Swatch } from "@/components/ui/Board";

export default function About() {
  return (
    <section id="about" data-scene="about" className="relative min-h-screen px-5 py-28 md:px-10 md:py-40">
      <Board>
        <Sticker x={2} y={19} r={-6} desktopOnly>fuelled by coffee ☕</Sticker>
        <Swatch x={29} y={74} r={7} color="#1F1712" label="#1F1712" desktopOnly />
        <Swatch x={24} y={82} r={-5} color="#FFFADE" label="#FFFADE" desktopOnly />
        <Print x={64} y={80} r={6} src="/img/avatar.png" caption="self-portrait" w={120} desktopOnly />
        <DoodlePiece x={1} y={82} r={-4} src="/doodles/chao.svg" w={170} desktopOnly />
      </Board>
      <div className="grid items-center gap-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <PhotoCard />
        </div>
        <div className="md:col-span-5">
          <p className="eyebrow mb-6 text-orange-deep">the girl behind it</p>
          <LineReveal as="h2" lines={about.lines} className="display text-[clamp(3rem,6.4vw,6rem)]" />
          <div className="mt-10 space-y-4 text-[17px] leading-relaxed">
            {about.bio.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <p className="mt-8 font-script text-5xl text-orange" aria-hidden>
            Bhavi
          </p>
        </div>
      </div>
    </section>
  );
}
