import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { LogoStudio } from "@/components/LogoStudio";
import { scenes } from "@/components/mockup-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Plinth — art-directed PSD mockups for designers" },
      { name: "description", content: "Hard light, blank objects, layered PSDs. Art-directed mockups for designers and creative studios — try your logo in the browser." },
      { property: "og:title", content: "Plinth — art-directed PSD mockups" },
      { property: "og:description", content: "Art-directed PSD mockups for designers and creative studios." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ABOUT = "is a mockup studio for designers who care how their work is seen. Every scene is shot with one hard light, blank objects and only the props they need — so your work stays the hero. Smart objects, separated shadows, nothing to fight.".split(" ");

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
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-5 mix-blend-difference text-background md:px-10">
        <a href="#top" className="font-serif text-2xl italic">Plinth</a>
        <nav className="flex gap-6 text-sm">
          <a href="#catalogue" className="hover:opacity-60">Catalogue</a>
          <a href="#studio" className="hover:opacity-60">Try your logo</a>
          <a href="#licence" className="hidden hover:opacity-60 sm:inline">Licence</a>
        </nav>
      </header>

      <section id="top" className="flex min-h-screen flex-col justify-end px-6 pb-16 pt-32 md:px-10">
        <p className="fade-up mb-8 text-xs uppercase tracking-[0.25em] text-muted-foreground" style={{ animationDelay: "0.1s" }}>
          Art-directed PSD mockups — free & premium
        </p>
        <h1 className="text-[15vw] font-medium leading-[0.88] tracking-[-0.05em] md:text-[11vw]">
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
        <div className="fade-up mt-12 flex flex-wrap items-end justify-between gap-6 text-sm" style={{ animationDelay: "0.9s" }}>
          <p className="max-w-sm text-muted-foreground">Blank objects. One hard light. Layered PSDs built for designers and creative studios.</p>
          <a href="#studio" className="rounded-full bg-primary px-6 py-3 text-primary-foreground transition hover:scale-105">Try your logo in the browser →</a>
        </div>
      </section>

      <section className="px-6 py-32 md:px-10"><ScrollWords /></section>

      <section id="catalogue" className="px-6 py-24 md:px-10">
        <div className="mb-10 flex items-end justify-between border-b border-border pb-4">
          <h2 className="text-3xl font-medium tracking-tight md:text-5xl">Catalogue <span className="font-serif italic text-muted-foreground">({scenes.length})</span></h2>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">6000 × 6000 px · PSD</p>
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {scenes.map((s, i) => (
            <a key={s.id} href="#studio" className="group block">
              <div className="aspect-[4/5] overflow-hidden bg-muted">
                <img src={s.src} alt={`${s.title} PSD mockup`} loading={i < 3 ? "eager" : "lazy"} className="h-full w-full object-cover transition duration-[1.2s] ease-out group-hover:scale-[1.06]" />
              </div>
              <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 text-sm">
                <div className="min-w-0"><span className="text-muted-foreground">{String(i + 1).padStart(2, "0")} </span>{s.title}<span className="ml-2 text-muted-foreground">{s.tag}</span></div>
                <span className={s.price === "Free" ? "font-serif text-base italic" : ""}>{s.price}</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section id="studio" className="bg-muted/50 px-6 py-24 md:px-10">
        <div className="mb-12 max-w-3xl">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Live preview</p>
          <h2 className="mt-4 text-4xl font-medium tracking-tight md:text-6xl">See your mark <span className="font-serif italic">in the light</span> before you buy.</h2>
          <p className="mt-4 text-muted-foreground">Previews are watermarked. The PSD gives you the clean, full‑resolution file with smart objects.</p>
        </div>
        <LogoStudio />
      </section>

      <section id="licence" className="grid gap-10 px-6 py-24 md:grid-cols-3 md:px-10">
        {[["Free", "Personal and commercial use. Credit appreciated, never required."], ["Premium", "Unlimited client projects. One seat per licence."], ["Studio", "Up to 10 seats and every future scene. €240 / year."]].map(([t, d]) => (
          <div key={t} className="border-t border-foreground pt-6">
            <h3 className="font-serif text-3xl italic">{t}</h3>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>

      <footer className="overflow-hidden px-6 pt-16 md:px-10">
        <div className="flex justify-between text-xs text-muted-foreground"><span>© 2026 Plinth Studio</span><span>Made for people who care how work is seen.</span></div>
        <p className="mt-6 font-serif text-[28vw] italic leading-[0.75] tracking-tight">Plinth</p>
      </footer>
    </div>
  );
}
