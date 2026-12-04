import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { LogoStudio } from "@/components/LogoStudio";
import { scenes } from "@/components/mockup-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Plinth — art-directed PSD mockups for designers" },
      { name: "description", content: "Art-directed, high-resolution PSD mockups for independent designers and creative studios. Explore the catalogue and preview your identity in the scene." },
      { property: "og:title", content: "Plinth — art-directed PSD mockups" },
      { property: "og:description", content: "Art-directed PSD mockups for designers and creative studios." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ABOUT = "is a mockup studio for designers who care how their work is seen. Every scene is built around considered composition, tactile surfaces and deliberate light — giving your identity room to do the talking. Layered PSDs are made to fit into a real creative workflow.".split(" ");
const categories = ["All", "Packaging", "Hospitality", "Stationery", "Apparel", "Print"];

function ScrollWords() {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLSpanElement>(".scroll-word"));
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.85 - r.top) / (r.height + window.innerHeight * 0.3)));
      const n = Math.floor(p * words.length);
      words.forEach((w, i) => w.classList.toggle("is-on", i < n));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <p ref={ref} className="max-w-5xl text-4xl font-medium leading-[1.1] tracking-tight md:text-6xl">
      <span className="font-serif italic">Plinth</span>{" "}
      {ABOUT.map((w, i) => <span key={i} className="scroll-word">{w} </span>)}
    </p>
  );
}

function Index() {
  const hero = ["Mockups", "with", "a", "point", "of", "view."];
  const [activeCategory, setActiveCategory] = useState("All");
  const filteredScenes = useMemo(
    () => activeCategory === "All" ? scenes : scenes.filter((scene) => scene.tag === activeCategory),
    [activeCategory],
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-5 text-background mix-blend-difference md:px-10">
        <a href="#top" className="font-serif text-2xl italic" aria-label="Plinth home">Plinth</a>
        <nav aria-label="Main navigation" className="flex gap-5 text-xs uppercase tracking-[0.12em] md:gap-7 md:text-sm">
          <a href="#catalogue" className="transition-opacity hover:opacity-60">Catalogue</a>
          <a href="#studio" className="transition-opacity hover:opacity-60">Logo preview</a>
          <a href="#licence" className="hidden transition-opacity hover:opacity-60 sm:inline">Licence</a>
        </nav>
      </header>

      <section id="top" className="hero-section relative flex min-h-[92svh] flex-col justify-end overflow-hidden px-6 pb-12 pt-32 md:min-h-screen md:px-10 md:pb-16">
        <div className="hero-image-grid" aria-hidden="true">
          <img src="/scenes/cup.jpg" alt="" fetchPriority="high" />
          <img src="/scenes/cards.jpg" alt="" />
          <img src="/scenes/poster.jpg" alt="" />
        </div>
        <div className="hero-shade" aria-hidden="true" />
        <p className="fade-up relative z-10 mb-8 text-xs uppercase tracking-[0.25em] text-white/75" style={{ animationDelay: "0.1s" }}>
          Art-directed PSD mockups · Free and premium
        </p>
        <h1 className="relative z-10 max-w-[1500px] text-[15vw] font-medium leading-[0.88] tracking-[-0.055em] text-white md:text-[10.5vw]">
          {hero.map((w, i) => (
            <span key={i} className="word-reveal mr-[0.18em]" style={{ animationDelay: `${0.15 + i * 0.09}s` }}>
              {w === "point" ? (
                <>
                  <span className="relative mx-[0.05em] inline-block h-[0.72em] w-[1.3em] overflow-hidden rounded-full align-[-0.04em]">
                    <img src="/scenes/can.jpg" alt="" fetchPriority="high" className="h-full w-full object-cover" />
                  </span>{" "}
                  <span className="font-serif italic">point</span>
                </>
              ) : w}
            </span>
          ))}
        </h1>
        <div className="fade-up relative z-10 mt-12 flex flex-wrap items-end justify-between gap-6 text-sm text-white" style={{ animationDelay: "0.9s" }}>
          <p className="max-w-sm text-white/75">Distinctive scenes. Considered light. Layered PSDs made for designers and creative studios.</p>
          <a href="#catalogue" className="rounded-full bg-white px-6 py-3 text-black transition hover:bg-white/85">Explore the catalogue ↗</a>
        </div>
        <span className="relative z-10 mt-12 text-[10px] uppercase tracking-[0.22em] text-white/55">Independent mockup studio · Est. 2026</span>
      </section>

      <section className="px-6 py-28 md:px-10 md:py-40"><ScrollWords /></section>

      <section id="catalogue" className="scroll-mt-20 px-6 py-20 md:px-10 md:py-28">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-border pb-5">
          <div>
            <p className="mb-3 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">The collection</p>
            <h2 className="text-4xl font-medium tracking-tight md:text-6xl">Objects, <span className="font-serif italic">in context.</span></h2>
          </div>
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">6000 × 6000 px · PSD format</p>
        </div>
        <div className="mb-9 flex flex-wrap gap-2" role="group" aria-label="Filter mockups by category">
          {categories.map((category) => (
            <button key={category} type="button" onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category}
              className={`rounded-full border px-4 py-2 text-xs transition ${activeCategory === category ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"}`}>
              {category}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {filteredScenes.map((s, i) => (
            <article key={s.id} className="group min-w-0">
              <a href="#studio" onClick={() => window.dispatchEvent(new CustomEvent("plinth:select-scene", { detail: s.id }))} className="block">
                <div className="catalogue-image relative aspect-[4/5] overflow-hidden bg-muted">
                  <img src={s.src} alt={s.title + " art-directed PSD mockup"} loading="lazy" className="h-full w-full object-cover transition duration-[1.1s] ease-out group-hover:scale-[1.045]" />
                  <span className="absolute left-4 top-4 bg-background/90 px-3 py-1.5 text-[10px] uppercase tracking-[0.15em] text-foreground backdrop-blur">{s.tag}</span>
                  <span className="catalogue-view absolute bottom-4 right-4 rounded-full bg-background px-4 py-2 text-xs text-foreground">Preview scene ↗</span>
                </div>
              </a>
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <h3 className="text-base font-medium">{String(scenes.findIndex((item) => item.id === s.id) + 1).padStart(2, "0")} / {s.title}</h3>
                <span className={s.price === "Free" ? "font-serif text-lg italic" : "text-sm"}>{s.price}</span>
              </div>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{s.description}</p>
              <p className="mt-3 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{s.dimensions} <span className="px-1.5">·</span> Layered PSD</p>
            </article>
          ))}
        </div>
        <p className="mt-10 border-t border-border pt-5 text-xs text-muted-foreground">Showing {filteredScenes.length} of {scenes.length} scenes. New scenes will be added to the collection.</p>
      </section>

      <section id="studio" className="scroll-mt-20 bg-[#f0efec] px-6 py-20 text-[#171715] md:px-10 md:py-28">
        <div className="mb-12 grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-end">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#77756f]">Browser tool · Preview only</p>
            <h2 className="mt-4 text-4xl font-medium tracking-tight md:text-6xl">Put your identity <span className="font-serif italic">in the scene.</span></h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#77756f]">Upload a logo, choose a scene and test the scale. The preview is a quick visual guide; the downloadable product is intended to provide the layered Photoshop workflow.</p>
        </div>
        <LogoStudio />
      </section>

      <section id="licence" className="scroll-mt-20 px-6 py-24 md:px-10 md:py-32">
        <div className="mb-12 max-w-2xl">
          <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Simple usage terms</p>
          <h2 className="mt-4 text-4xl font-medium tracking-tight md:text-6xl">Made to be <span className="font-serif italic">used.</span></h2>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            ["Free", "Personal and commercial use. Credit appreciated, never required."],
            ["Premium", "Unlimited client projects. One seat per licence."],
            ["Studio", "Up to 10 seats and every future scene. £240 / year."],
          ].map(([title, description]) => (
            <div key={title} className="border-t border-foreground pt-6">
              <h3 className="font-serif text-3xl italic">{title}</h3>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 max-w-2xl text-xs leading-relaxed text-muted-foreground">Licence terms shown here are a summary. Make sure the full terms are available alongside each product before taking payment.</p>
      </section>

      <footer className="overflow-hidden border-t border-border px-6 pt-10 md:px-10">
        <div className="flex flex-wrap justify-between gap-3 text-xs text-muted-foreground"><span>© 2026 Plinth Studio</span><span>Art-directed mockups for independent creatives.</span></div>
        <p className="mt-10 font-serif text-[28vw] italic leading-[0.75] tracking-tight">Plinth</p>
        <div className="flex justify-between py-8 text-[10px] uppercase tracking-[0.16em] text-muted-foreground"><a href="#top">Back to top ↑</a><a href="#licence">Usage & licence</a></div>
      </footer>
    </div>
  );
}
