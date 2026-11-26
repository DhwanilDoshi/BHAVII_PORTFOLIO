import { testimonials } from "@/content/site";
import { LineReveal } from "@/components/ui/motion";

// 🚩 These quotes are AI-written placeholders (see content/site.ts). Real ones from Bhavi's clients are needed before launch.
export default function Testimonials() {
  const showFlag = process.env.NODE_ENV !== "production";
  return (
    <section id="testimonials" data-scene="testimonials" className="relative px-5 py-32 text-ink md:px-10">
      <div className="md:ml-[44%]">
        <p className="eyebrow mb-6 text-orange">kind words</p>
        <LineReveal as="h2" lines={["what clients say"]} className="display text-[clamp(2.8rem,6vw,5.6rem)]" />
        <ul className="mt-14 space-y-6">
          {testimonials.map((t, i) => (
            <li
              key={i}
              className="relative bg-paper p-8 shadow-[0_16px_26px_-14px_rgba(0,0,0,0.35)]"
              style={{ rotate: `${[-1.5, 1, -0.5][i % 3]}deg` }}
            >
              <span aria-hidden className="absolute left-1/2 -top-2 h-4 w-14 -translate-x-1/2 -rotate-3 bg-orange/70" />
              {showFlag && t.placeholder && (
                <span className="absolute right-4 top-4 rounded-full bg-orange px-3 py-1 text-[11px] font-semibold text-night">
                  🚩 placeholder
                </span>
              )}
              <blockquote className="sass text-[clamp(1.5rem,2.4vw,2rem)] leading-snug">“{t.quote}”</blockquote>
              <p className="mt-5 text-[13px] text-muted">
                {t.name} · {t.role}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
