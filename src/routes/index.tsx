import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LogoStudio } from "@/components/LogoStudio";
import { scenes } from "@/components/mockup-data";
import defaultSiteContent from "../../content/site.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Exhibi — art-directed PSD mockups for designers" },
      { name: "description", content: "Art-directed, high-resolution PSD mockups for independent designers and creative studios. Explore considered collections and themes." },
      { property: "og:title", content: "Exhibi — art-directed PSD mockups" },
      { property: "og:description", content: "Distinctive scenes. Considered light. Layered PSDs made for designers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});


function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        node.classList.add("is-visible");
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}

function ScrollWords({ brand, body }: { brand: string; body: string }) {
  const about = body.split(" ");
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
  return <p ref={ref} className="max-w-5xl text-4xl font-medium leading-[1.1] tracking-tight md:text-6xl"><span className="font-serif italic">{brand}</span>{" "}{about.map((w, i) => <span key={i} className="scroll-word">{w} </span>)}</p>;
}

function Index() {
  const [content, setContent] = useState(defaultSiteContent);
  const collections = content.collections;
  const themes = content.themes;
  useEffect(() => {
    let active = true;
    fetch("/api/content", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Content unavailable")))
      .then((saved) => { if (active) setContent(saved); })
      .catch((error) => console.error("Could not load saved site content", error));
    return () => { active = false; };
  }, []);
  const contentScenes = scenes.map((scene) => ({ ...scene, ...content.products.find((product: { id: string }) => product.id === scene.id) }));
  const hero = content.heroTitle.split(" ");
  const heroSlides = content.hero?.slides ?? [];
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  useEffect(() => {
    if (content.hero?.mode !== "carousel" || heroSlides.length < 2) return;
    const timer = window.setInterval(() => setHeroSlideIndex((index) => (index + 1) % heroSlides.length), 5500);
    return () => window.clearInterval(timer);
  }, [content.hero?.mode, heroSlides.length]);
  const categories = ["All", ...Array.from(new Set(contentScenes.map((scene) => scene.tag)))];
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeTheme, setActiveTheme] = useState("All");
  const [activeCollection, setActiveCollection] = useState("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const filteredScenes = useMemo(() => {
    let result = activeCategory === "All" ? contentScenes : contentScenes.filter((scene) => scene.tag === activeCategory);
    if (activeCollection !== "All") {
      const collection = collections.find((item) => item.id === activeCollection);
      if (collection) result = result.filter((scene) => collection.products.includes(scene.id));
    }
    if (activeTheme !== "All") {
      const theme = themes.find((item) => item.name === activeTheme);
      if (theme?.freeOnly) result = result.filter((scene) => scene.price === "Free");
      else if (theme) result = result.filter((scene) => theme.tags.includes(scene.tag));
    }
    return result;
  }, [activeCategory, activeTheme, activeCollection, contentScenes]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="site-nav fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-4 px-4 py-4 md:px-8">
        <nav aria-label="Main navigation" className="nav-glass hidden items-center gap-1 rounded-full p-1 md:absolute md:left-1/2 md:-translate-x-1/2 md:flex">
          <a href="#collections" className="nav-link">{content.ui.navCollections}</a>
          <a href="#themes" className="nav-link">{content.ui.navThemes}</a>
          <a href="#catalogue" className="nav-link">{content.ui.navCatalogue}</a>
          <a href="/studio" className="nav-link">{content.ui.navStudio}</a>
        </nav>
        <div className="flex items-center gap-2">
          <a href="#catalogue" className="nav-shop hidden rounded-full px-4 py-2 text-xs md:inline-flex">{content.ui.navExplore} <span>↗</span></a>
          <button type="button" className="nav-menu-button nav-glass rounded-full px-4 py-2 text-xs md:hidden" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? content.ui.navClose : content.ui.navMenu}</button>
        </div>
        {menuOpen && <nav className="mobile-nav nav-glass absolute left-4 right-4 top-[72px] flex flex-col rounded-2xl p-3 md:hidden"><a onClick={() => setMenuOpen(false)} href="#collections">{content.ui.navCollections} ↗</a><a onClick={() => setMenuOpen(false)} href="#themes">{content.ui.navThemes} ↗</a><a onClick={() => setMenuOpen(false)} href="#catalogue">{content.ui.navCatalogue} ↗</a><a onClick={() => setMenuOpen(false)} href="/studio">{content.ui.navStudio} ↗</a><a onClick={() => setMenuOpen(false)} href="#licence">{content.ui.navLicence} ↗</a></nav>}
      </header>

      <section id="top" className="hero-section relative flex min-h-[92svh] flex-col justify-end overflow-hidden px-6 pb-12 pt-32 md:min-h-screen md:px-10 md:pb-16">
        {content.hero?.mode === "carousel" && heroSlides.length > 0 ? (
          <div className="absolute inset-0 overflow-hidden" aria-label="Homepage image carousel">
            <div className="flex h-full transition-transform duration-700 ease-in-out" style={{ width: `${heroSlides.length * 100}%`, transform: `translateX(-${heroSlideIndex * 100 / heroSlides.length}%)` }}>
              {heroSlides.map((slide, index) => <img key={slide.src} src={slide.src} alt={slide.alt || "Exhibi featured mockup"} fetchPriority={index === 0 ? "high" : "auto"} loading={index === 0 ? "eager" : "lazy"} decoding="async" className="h-full shrink-0 object-cover" style={{ width: `${100 / heroSlides.length}%` }} />)}
            </div>
          </div>
        ) : (
          <div className="hero-image-grid" aria-hidden="true"><img src="/media/scenes/cup.jpg" alt="" fetchPriority="high" loading="eager" decoding="async" /><img src="/media/scenes/cards.jpg" alt="" loading="eager" decoding="async" /><img src="/media/scenes/poster.jpg" alt="" loading="lazy" decoding="async" /></div>
        )}
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-orbit" aria-hidden="true" />
        <p className="fade-up relative z-10 mb-8 text-xs uppercase tracking-[0.25em] text-white/75" style={{ animationDelay: "0.1s" }}>{content.heroEyebrow}</p>
        <h1 className="relative z-10 max-w-[1500px] text-[15vw] font-medium leading-[0.88] tracking-[-0.055em] text-white md:text-[10.5vw]">{hero.map((w, i) => <span key={i} className="word-reveal mr-[0.18em]" style={{ animationDelay: `${0.15 + i * 0.09}s` }}>{w === "point" ? <><span className="relative mx-[0.05em] inline-block h-[0.72em] w-[1.3em] overflow-hidden rounded-full align-[-0.04em]"><img src="/media/scenes/can.jpg" alt="" fetchPriority="high" loading="eager" decoding="async" className="h-full w-full object-cover" /></span>{" "}<span className="font-serif italic">point</span></> : w}</span>)}</h1>
        <div className="fade-up relative z-10 mt-12 flex flex-wrap items-end justify-between gap-6 text-sm text-white" style={{ animationDelay: "0.9s" }}><p className="max-w-sm text-white/75">{content.heroDescription}</p><a href="#collections" className="hero-cta rounded-full bg-white px-6 py-3 text-black">{content.heroCta}</a></div>
        <span className="relative z-10 mt-12 text-[10px] uppercase tracking-[0.22em] text-white/55">{content.heroFooter}</span>
        <a href="#collections" className="hero-scroll absolute bottom-10 right-10 hidden text-[10px] uppercase tracking-[0.18em] text-white/65 md:block">{content.ui.scrollPrompt}</a>
      </section>

      <section className="px-6 py-24 md:px-10 md:py-36"><ScrollWords brand={content.introBrand} body={content.introBody} /></section>

      <section id="collections" className="scroll-mt-24 px-6 pb-24 md:px-10 md:pb-36">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div><p className="section-kicker">{content.ui.collectionsEyebrow}</p><h2 className="mt-3 text-4xl font-medium tracking-tight md:text-6xl">{content.ui.collectionsTitle}<span className="font-serif italic">.</span></h2></div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{content.ui.collectionsDescription}</p>
        </Reveal>
        <div className="grid gap-4 md:grid-cols-3">
          {collections.map((collection, i) => <Reveal key={collection.id} className={`collection-card group ${i === 1 ? "collection-card-offset" : ""}`}>
            <a href="#catalogue" onClick={() => { setActiveCategory("All"); setActiveTheme("All"); setActiveCollection(collection.id); }} className="block">
              <div className="collection-image relative aspect-[4/5] overflow-hidden"><img src={collection.image} alt={collection.title} loading="lazy" decoding="async" sizes="(min-width: 768px) 33vw, 100vw" /><span className="collection-number">{collection.number} {content.ui.collectionSuffix}</span><span className="collection-arrow">↗</span></div>
              <div className="flex items-start justify-between gap-4 pt-4"><div><h3 className="text-2xl font-medium tracking-tight">{collection.title}</h3><p className="mt-1 text-xs text-muted-foreground">{collection.subtitle}</p></div><span className="pt-1 text-xs text-muted-foreground">{collection.products.length} {content.ui.sceneCount}</span></div>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">{collection.description}</p>
            </a>
          </Reveal>)}
        </div>
      </section>

      <section id="themes" className="scroll-mt-24 bg-[#efeee9] px-6 py-20 text-[#191816] md:px-10 md:py-28">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-5"><div><p className="section-kicker text-[#77756f]">{content.ui.themesEyebrow}</p><h2 className="mt-3 text-4xl font-medium tracking-tight md:text-6xl">{content.ui.themesTitle.split(" ").slice(0,-1).join(" ")} <span className="font-serif italic">{content.ui.themesTitle.split(" ").slice(-1)[0]}</span></h2></div><p className="max-w-xs text-sm leading-relaxed text-[#77756f]">{content.ui.themesDescription}</p></Reveal>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{themes.map((theme, i) => <button key={theme.name} type="button" onClick={() => { setActiveTheme(theme.name); setActiveCategory("All"); document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" }); }} className="theme-tile text-left"><span className="text-[10px] uppercase tracking-[0.18em] text-[#77756f]">0{i + 1} {content.ui.themeSuffix}</span><span className="mt-10 block text-2xl font-medium tracking-tight">{theme.name}</span><span className="mt-2 block text-xs text-[#77756f]">{theme.note}</span><span className="theme-arrow mt-8 block text-xl">↗</span></button>)}</div>
      </section>

      <section id="catalogue" className="scroll-mt-20 px-6 py-24 md:px-10 md:py-32">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-border pb-5"><div><p className="section-kicker">{activeCollection !== "All" ? `Collection / ${collections.find((item) => item.id === activeCollection)?.title}` : activeTheme === "All" ? content.ui.catalogueEyebrow : `Theme / ${activeTheme}`}</p><h2 className="mt-3 text-4xl font-medium tracking-tight md:text-6xl">{content.ui.catalogueTitle.replace(/\.$/, "")}<span className="font-serif italic">.</span></h2></div><p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{content.catalogueSpec}</p></Reveal>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4"><div className="flex flex-wrap gap-2" role="group" aria-label="Filter mockups by category">{categories.map((category) => <button key={category} type="button" onClick={() => { setActiveCategory(category); setActiveTheme("All"); setActiveCollection("All"); }} aria-pressed={activeCategory === category} className={`filter-pill ${activeCategory === category && activeTheme === "All" ? "is-active" : ""}`}>{category}</button>)}</div>{(activeTheme !== "All" || activeCollection !== "All") && <button type="button" className="text-xs underline underline-offset-4" onClick={() => { setActiveTheme("All"); setActiveCollection("All"); setActiveCategory("All"); }}>{content.ui.clearFilters}</button>}</div>
        <div className="mb-8 flex flex-wrap gap-2">{themes.map((theme) => <button key={theme.name} type="button" onClick={() => { setActiveTheme(activeTheme === theme.name ? "All" : theme.name); setActiveCategory("All"); setActiveCollection("All"); }} className={`theme-chip ${activeTheme === theme.name ? "is-active" : ""}`}>{theme.name}</button>)}</div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{filteredScenes.map((s, i) => <article key={s.id} className="product-card group min-w-0"><a href="#studio" onClick={() => window.dispatchEvent(new CustomEvent("exhibi:select-scene", { detail: s.id }))} className="block"><div className="catalogue-image relative aspect-[4/5] overflow-hidden bg-muted"><img src={s.src} alt={s.title + " " + content.ui.productAltSuffix} loading="lazy" decoding="async" sizes="(min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw" className="h-full w-full object-cover" /><span className="product-tag">{s.tag}</span><span className="catalogue-view">{content.ui.previewScene}</span></div></a><div className="mt-4 flex items-baseline justify-between gap-4"><h3 className="text-base font-medium">{String(scenes.findIndex((item) => item.id === s.id) + 1).padStart(2, "0")} / {s.title}</h3><span className={s.price === "Free" ? "font-serif text-lg italic" : "text-sm"}>{s.price}</span></div><p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{s.description}</p><p className="mt-3 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{s.dimensions} <span className="px-1.5">·</span> Layered PSD</p></article>)}</div>
        <p className="mt-10 border-t border-border pt-5 text-xs text-muted-foreground">{content.ui.showing} {filteredScenes.length} {content.ui.of} {contentScenes.length} {content.ui.scenesSuffix} {content.catalogueFooter}</p>
      </section>

      <section id="studio" className="scroll-mt-20 bg-[#f0efec] px-6 py-20 text-[#171715] md:px-10 md:py-28"><div className="mb-12 grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-end"><div><p className="section-kicker text-[#77756f]">{content.studioEyebrow}</p><h2 className="mt-4 text-4xl font-medium tracking-tight md:text-6xl">{content.studioTitle}</h2></div><p className="max-w-md text-sm leading-relaxed text-[#77756f]">{content.studioDescription}</p></div><a href="/studio" className="mb-8 inline-flex items-center gap-3 rounded-full bg-[#171715] px-5 py-3 text-xs text-white transition hover:bg-black/75">Open Exhibi Studio <span aria-hidden="true">↗</span></a><LogoStudio copy={content.studioTool} products={content.products} /></section>

      <section id="licence" className="scroll-mt-20 px-6 py-24 md:px-10 md:py-32"><div className="mb-12 max-w-2xl"><p className="section-kicker">{content.licenceEyebrow}</p><h2 className="mt-4 text-4xl font-medium tracking-tight md:text-6xl">{content.licenceTitle}</h2></div><div className="grid gap-8 md:grid-cols-3">{[[content.freeTitle, content.freeDescription], [content.premiumTitle, content.premiumDescription], [content.studioLicenceTitle, content.studioLicenceDescription]].map(([title, description]) => <div key={title} className="border-t border-foreground pt-6"><h3 className="font-serif text-3xl italic">{title}</h3><p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">{description}</p></div>)}</div><p className="mt-10 max-w-2xl text-xs leading-relaxed text-muted-foreground">{content.licenceDisclaimer}</p></section>

      <footer className="overflow-hidden border-t border-border px-6 pt-10 md:px-10"><div className="flex flex-wrap justify-between gap-3 text-xs text-muted-foreground"><span>{content.footerCopyright}</span><span>{content.footerDescription}</span></div><a href="#top" aria-label={`${content.brandName} home`} className="footer-wordmark mt-20 block text-center font-serif italic leading-[0.78] tracking-[-0.055em]">{content.footerWordmark}<span className="not-italic">.</span></a><div className="flex justify-between py-8 text-[10px] uppercase tracking-[0.16em] text-muted-foreground"><a href="#top">{content.ui.backToTop}</a><a href="#licence">{content.ui.usageLicence}</a></div></footer>
    </div>
  );
}
