import Experience from "@/components/three/Experience";
import { Header } from "@/components/ui/Chrome";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Personality from "@/components/sections/Personality";
import Story from "@/components/sections/Story";
import Boss from "@/components/sections/Boss";
import Skills from "@/components/sections/Skills";
import Work from "@/components/sections/Work";
import Brands from "@/components/sections/Brands";
import Testimonials from "@/components/sections/Testimonials";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Experience />
      <Header />
      <main className="relative">
        {/* Part I: her */}
        <Hero />
        <About />
        <Personality />
        {/* Part II: her story */}
        <Story />
        <Boss />
        {/* Part III: what she does and has done */}
        <Skills />
        <Work />
        <Brands />
        <Testimonials />
        {/* Part IV: let's talk */}
        <Contact />
      </main>
    </>
  );
}
