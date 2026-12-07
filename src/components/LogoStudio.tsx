import { useEffect, useRef, useState } from "react";
import { scenes, type Scene } from "./mockup-data";

export function LogoStudio({ copy, products }: { copy: Record<string, string>; products: Array<{ id: string; title: string }> }) {
  const MARK = copy.mark;
  const [scene, setScene] = useState<Scene>(scenes[0]!);
  const [logo, setLogo] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [opacity, setOpacity] = useState(82);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const selectScene = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      const next = scenes.find((item) => item.id === id);
      if (next) setScene(next);
    };
    window.addEventListener("exhibi:select-scene", selectScene);
    return () => window.removeEventListener("exhibi:select-scene", selectScene);
  }, []);

  const onFile = (f: File | undefined) => {
    if (!f) return;
    if (!["image/png", "image/svg+xml", "image/jpeg"].includes(f.type)) return;
    const r = new FileReader();
    r.onload = () => setLogo(String(r.result));
    r.readAsDataURL(f);
  };

  const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => {
    const image = new Image();
    image.onload = () => res(image);
    image.onerror = rej;
    image.src = src;
  });

  const download = async () => {
    if (!logo) return;
    try {
      const [bg, lg] = await Promise.all([load(scene.src), load(logo)]);
      const canvas = document.createElement("canvas");
      canvas.width = bg.width;
      canvas.height = bg.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(bg, 0, 0);
      const width = (canvas.width * scene.w * scale) / 100;
      const height = (width * lg.height) / lg.width;
      ctx.globalAlpha = opacity / 100;
      ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(lg, (canvas.width * scene.x) / 100 - width / 2, (canvas.height * scene.y) / 100 - height / 2, width, height);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(-Math.PI / 6);
      ctx.font = `600 ${Math.round(canvas.width / 28)}px Inter Tight, sans-serif`;
      ctx.fillStyle = "rgba(20,20,20,0.22)";
      ctx.textAlign = "center";
      for (let y = -canvas.height; y < canvas.height; y += canvas.width / 7) {
        for (let x = -canvas.width; x < canvas.width; x += canvas.width / 2.4) {
          ctx.fillText(MARK, x + ((y / 10) % 200), y);
        }
      }
      ctx.restore();
      const anchor = document.createElement("a");
      anchor.download = `exhibi-${scene.id}-preview.jpg`;
      anchor.href = canvas.toDataURL("image/jpeg", 0.88);
      anchor.click();
    } catch (error) {
      console.error("Could not export the preview", error);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.75fr)] lg:gap-12">
      <div className="relative aspect-square select-none overflow-hidden bg-[#e5e2dc]" onContextMenu={(event) => event.preventDefault()} data-testid="studio-canvas">
        <img src={scene.src} alt={`${products.find((product) => product.id === scene.id)?.title ?? scene.title} mockup scene`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        {logo && (
          <img src={logo} alt="Your uploaded logo preview" draggable={false} className="absolute mix-blend-multiply transition-all duration-300"
            style={{ left: `${scene.x}%`, top: `${scene.y}%`, width: `${scene.w * scale}%`, opacity: opacity / 100, transform: "translate(-50%,-50%)" }} />
        )}
        <div aria-hidden className="pointer-events-none absolute -inset-1/2 flex rotate-[-30deg] flex-col justify-around opacity-25">
          {Array.from({ length: 14 }).map((_, index) => (
            <div key={index} className="whitespace-nowrap text-sm font-semibold tracking-[0.3em] text-foreground" style={{ marginLeft: `${(index % 2) * -80}px` }}>
              {Array.from({ length: 12 }).map(() => MARK).join("   ")}
            </div>
          ))}
        </div>
        {!logo && (
          <button type="button" onClick={() => input.current?.click()} className="absolute inset-0 m-auto h-fit w-fit rounded-full bg-background/90 px-6 py-3 text-sm font-medium text-foreground backdrop-blur-sm transition hover:scale-105">
            {copy.addLogo}
          </button>
        )}
        <span className="absolute bottom-4 left-4 bg-background/85 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-foreground backdrop-blur">{copy.watermarkedPreview}</span>
      </div>

      <div className="flex flex-col gap-7">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#77756f]">{copy.yourArtwork}</p>
          <input ref={input} type="file" accept="image/png,image/svg+xml,image/jpeg" className="hidden" aria-label={copy.uploadLabel} onChange={(event) => onFile(event.target.files?.[0])} />
          <button type="button" onClick={() => input.current?.click()} className="mt-3 w-full border border-dashed border-[#aaa79f] px-4 py-5 text-left text-sm transition hover:border-[#171715]">
            {logo ? copy.replaceLogo : copy.chooseLogo} <span className="block pt-1 text-xs text-[#77756f]">{copy.logoHint}</span>
          </button>
          {logo && <button type="button" onClick={() => { setLogo(null); if (input.current) input.current.value = ""; }} className="mt-2 text-xs text-[#77756f] underline underline-offset-4">{copy.removeArtwork}</button>}
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#77756f]">{copy.chooseScene}</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {scenes.map((item) => (
              <button type="button" key={item.id} onClick={() => setScene(item)} aria-label={products.find((product) => product.id === item.id)?.title ?? item.title} title={products.find((product) => product.id === item.id)?.title ?? item.title} aria-pressed={item.id === scene.id}
                className={`group relative aspect-square overflow-hidden transition ${item.id === scene.id ? "ring-2 ring-[#171715] ring-offset-2 ring-offset-[#f0efec]" : "opacity-65 hover:opacity-100"}`}>
                <img src={item.src} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-[#77756f]">{copy.selected}{products.find((product) => product.id === scene.id)?.title ?? scene.title}</p>
        </div>

        <div>
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em]"><label htmlFor="logo-scale">{copy.logoSize}</label><span>{Math.round(scale * 100)}%</span></div>
          <input id="logo-scale" type="range" min={0.5} max={1.8} step={0.05} value={scale} onChange={(event) => setScale(Number(event.target.value))} className="mt-3 w-full accent-[#171715]" />
        </div>

        <div>
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em]"><label htmlFor="logo-opacity">{copy.artworkOpacity}</label><span>{opacity}%</span></div>
          <input id="logo-opacity" type="range" min={25} max={100} step={1} value={opacity} onChange={(event) => setOpacity(Number(event.target.value))} className="mt-3 w-full accent-[#171715]" />
        </div>

        <div className="mt-auto border-t border-[#d2d0c9] pt-5">
          <button type="button" onClick={download} disabled={!logo} className="w-full bg-[#171715] px-6 py-4 text-sm font-medium text-white transition hover:bg-[#393832] disabled:cursor-not-allowed disabled:opacity-30">
            {copy.export}
          </button>
          <p className="mt-3 text-xs leading-relaxed text-[#77756f]">{copy.exportHint}</p>
        </div>
      </div>
    </div>
  );
}
