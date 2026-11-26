import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/content/site";
import { Header } from "@/components/ui/Chrome";
import { Doodle, LineReveal } from "@/components/ui/motion";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: `${p.name} · Bhavi Doshi`, description: p.summary } : {};
}

export default function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <>
      <Header />
      <Suspense fallback={<main className="min-h-screen" />}>
        <Project params={params} />
      </Suspense>
    </>
  );
}

async function Project({ params }: { params: PageProps<"/work/[slug]">["params"] }) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <main className="px-5 pb-16 pt-32 md:px-10">
        <Link href="/#work" className="ulink text-[14px] font-medium text-muted">
          <span className="arr rotate-180">↗</span> all work
        </Link>

        <header className="relative mt-10 grid gap-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="eyebrow text-orange-deep">
              {String(index + 1).padStart(2, "0")} · {p.kind}
            </p>
            <LineReveal as="h1" lines={[p.name]} className="display mt-4 text-[clamp(4rem,12vw,11rem)]" />
            <p className="sass mt-2 text-[clamp(1.8rem,3vw,2.6rem)] text-orange">{p.discipline}</p>
            <p className="mt-8 max-w-[52ch] text-[17px] leading-relaxed">{p.summary}</p>
          </div>
          <Doodle src={p.doodle} className="w-full max-w-[460px] self-center md:col-span-5" />
        </header>

        <ul className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10 md:grid-cols-2">
          {p.points.map((pt) => (
            <li key={pt} className="bg-cream p-6 text-[15px] leading-relaxed">
              <span className="mr-3 text-orange">✶</span>
              {pt}
            </li>
          ))}
        </ul>

        <div className="mt-16 space-y-6">
          {p.images.map((src, i) => (
            <div key={src} className="relative aspect-[841/595] overflow-hidden rounded-3xl bg-sand">
              <Image src={src} alt={`${p.name}, image ${i + 1}`} fill sizes="100vw" className="object-cover" priority={i === 0} />
            </div>
          ))}
        </div>

        <Link href={`/work/${next.slug}`} className="group mt-24 block border-t border-ink/15 pt-10">
          <span className="eyebrow text-muted">next project</span>
          <span className="display mt-3 flex items-baseline gap-4 text-[clamp(3rem,9vw,8rem)] transition-colors group-hover:text-orange">
            {next.name} <span className="text-orange transition-transform group-hover:translate-x-3">→</span>
          </span>
        </Link>
    </main>
  );
}
