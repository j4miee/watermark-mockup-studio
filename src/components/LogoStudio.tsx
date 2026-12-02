import { useRef, useState } from "react";
import { scenes, type Scene } from "./mockup-data";

const MARK = "PLINTH · PREVIEW";

export function LogoStudio() {
  const [scene, setScene] = useState<Scene>(scenes[0]!);
  const [logo, setLogo] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const input = useRef<HTMLInputElement>(null);

  const onFile = (f: File | undefined) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setLogo(String(r.result));
    r.readAsDataURL(f);
  };

  const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

  const download = async () => {
    if (!logo) return;
    const [bg, lg] = await Promise.all([load(scene.src), load(logo)]);
    const c = document.createElement("canvas");
    c.width = bg.width; c.height = bg.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(bg, 0, 0);
    const w = (c.width * scene.w * scale) / 100;
    const h = (w * lg.height) / lg.width;
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(lg, (c.width * scene.x) / 100 - w / 2, (c.height * scene.y) / 100 - h / 2, w, h);
    ctx.globalCompositeOperation = "source-over";
    ctx.save();
    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate(-Math.PI / 6);
    ctx.font = `600 ${Math.round(c.width / 28)}px Inter Tight, sans-serif`;
    ctx.fillStyle = "rgba(20,20,20,0.22)";
    ctx.textAlign = "center";
    for (let y = -c.height; y < c.height; y += c.width / 7)
      for (let x = -c.width; x < c.width; x += c.width / 2.4) ctx.fillText(MARK, x + ((y / 10) % 200), y);
    ctx.restore();
    const a = document.createElement("a");
    a.download = `plinth-${scene.id}-preview.jpg`;
    a.href = c.toDataURL("image/jpeg", 0.85);
    a.click();
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="relative aspect-square select-none overflow-hidden bg-muted" onContextMenu={(e) => e.preventDefault()} data-testid="studio-canvas">
        <img src={scene.src} alt={`${scene.title} mockup`} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        {logo && (
          <img src={logo} alt="Your logo" draggable={false} className="absolute mix-blend-multiply transition-all duration-500"
            style={{ left: `${scene.x}%`, top: `${scene.y}%`, width: `${scene.w * scale}%`, transform: "translate(-50%,-50%)" }} />
        )}
        <div aria-hidden className="pointer-events-none absolute -inset-1/2 flex rotate-[-30deg] flex-col justify-around opacity-25">
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className="whitespace-nowrap text-sm font-semibold tracking-[0.3em] text-foreground" style={{ marginLeft: `${(i % 2) * -80}px` }}>
              {Array.from({ length: 12 }).map(() => MARK).join("   ")}
            </div>
          ))}
        </div>
        {!logo && (
          <button onClick={() => input.current?.click()} className="absolute inset-0 m-auto h-fit w-fit rounded-full bg-background/90 px-6 py-3 text-sm font-medium backdrop-blur-sm transition hover:scale-105">
            Drop in your logo →
          </button>
        )}
      </div>
      <div className="flex flex-col gap-8">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">01 — Logo</p>
          <input ref={input} type="file" accept="image/png,image/svg+xml,image/jpeg" className="hidden" aria-label="Upload logo" onChange={(e) => onFile(e.target.files?.[0])} />
          <button onClick={() => input.current?.click()} className="mt-3 w-full border border-dashed border-foreground/30 px-4 py-6 text-left text-sm transition hover:border-foreground">
            {logo ? "Replace logo" : "Upload a PNG or SVG"} <span className="text-muted-foreground">— transparent works best</span>
          </button>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">02 — Scene</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {scenes.map((s) => (
              <button key={s.id} onClick={() => setScene(s)} aria-label={s.title}
                className={`relative aspect-square overflow-hidden transition ${s.id === scene.id ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : "opacity-60 hover:opacity-100"}`}>
                <img src={s.src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">03 — Size</p>
          <input type="range" min={0.5} max={1.8} step={0.05} value={scale} onChange={(e) => setScale(Number(e.target.value))} aria-label="Logo size" className="mt-4 w-full accent-foreground" />
        </div>
        <div className="mt-auto flex flex-col gap-3">
          <button onClick={download} disabled={!logo} className="bg-primary px-6 py-4 text-sm font-medium text-primary-foreground transition hover:opacity-85 disabled:opacity-30">
            Download watermarked preview
          </button>
          <a href="#catalogue" className="border border-foreground px-6 py-4 text-center text-sm font-medium transition hover:bg-foreground hover:text-background">
            Get the clean layered PSD — {scene.price}
          </a>
        </div>
      </div>
    </div>
  );
}
