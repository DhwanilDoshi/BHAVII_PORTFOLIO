import { brands } from "@/content/site";

/** Picker 9 A + B: brand names orbit around her in a 3D ring, with a ribbon underneath. */
export default function Brands() {
  const ribbon = [...brands, ...brands];
  return (
    <section id="brands" data-scene="brands" className="relative flex min-h-screen flex-col justify-between overflow-hidden py-28 text-ink">
      <div className="px-5 md:px-10">
        <p className="eyebrow text-orange">brands she&apos;s built with</p>
        <h2 className="sr-only">Brands: {brands.join(", ")}</h2>
      </div>

      <div aria-hidden className="relative -mt-[6vh] hidden h-[50vh] items-center justify-center [perspective:1100px] md:flex">
        <div className="brand-ring relative h-10 w-2">
          {brands.map((b, i) => (
            <span
              key={b}
              className="absolute left-1/2 top-1/2 whitespace-nowrap rounded-full border border-orange/70 bg-paper px-5 py-2 text-lg font-semibold text-ink [backface-visibility:hidden]"
              style={{ transform: `translate(-50%,-50%) rotateY(${(i * 360) / brands.length}deg) translateZ(clamp(220px, 24vw, 360px))` }}
            >
              {b}
            </span>
          ))}
        </div>
      </div>

      <div aria-hidden className="border-y border-ink/10 py-5">
        <div className="marquee">
          {ribbon.map((b, i) => (
            <span key={i} className="flex items-center whitespace-nowrap px-6 text-[clamp(1.8rem,4vw,3.4rem)]">
              <span className={i % 2 ? "sass text-orange" : "display"}>{b}</span>
              <span className="ml-12 text-orange">✶</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
