import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, ArrowLeft, ImagePlus, RotateCcw, Smartphone, Tablet, Laptop, Monitor, Tv, Sparkles } from "lucide-react";

type Device = "phone" | "tablet" | "laptop" | "desktop" | "tv";
type Backdrop = { name: string; value: string };
const devices: { id: Device; label: string; icon: typeof Smartphone }[] = [
  { id: "phone", label: "Phone", icon: Smartphone },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "laptop", label: "Laptop", icon: Laptop },
  { id: "desktop", label: "Desktop", icon: Monitor },
  { id: "tv", label: "Television", icon: Tv },
];
const backdrops: Backdrop[] = [
  { name: "Chalk", value: "#e9e7e1" },
  { name: "Paper", value: "#f5f2eb" },
  { name: "Mist", value: "#dce1df" },
  { name: "Stone", value: "#b9b6af" },
  { name: "Ink", value: "#242522" },
  { name: "Olive", value: "#74796a" },
  { name: "Clay", value: "#b77e68" },
  { name: "Blue", value: "#aebfca" },
];

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [
      { title: "Exhibi Studio — Free screen mockup editor" },
      { name: "description", content: "Create considered digital screen mockups in your browser. Free, fast and made for designers." },
    ],
  }),
  component: Studio,
});

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

function Studio() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [device, setDevice] = useState<Device>("phone");
  const [backdrop, setBackdrop] = useState(backdrops[0]);
  const [artwork, setArtwork] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [offsetY, setOffsetY] = useState(0);
  const [showGrid, setShowGrid] = useState(false);

  useEffect(() => {
    if (!artwork) { imageRef.current = null; draw(); return; }
    const image = new Image();
    image.onload = () => { imageRef.current = image; draw(); };
    image.src = artwork;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [artwork]);

  useEffect(() => { draw(); }, [device, backdrop, zoom, offsetY, showGrid]);

  function draw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = backdrop.value;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W * .5, H * .44, 80, W * .5, H * .44, W * .68);
    glow.addColorStop(0, "rgba(255,255,255,.34)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    if (showGrid) {
      ctx.save(); ctx.strokeStyle = "rgba(30,30,28,.055)"; ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      ctx.restore();
    }

    const configs: Record<Device, { w: number; h: number; radius: number; inset: number }> = {
      phone: { w: 560, h: 1120, radius: 88, inset: 22 },
      tablet: { w: 900, h: 1180, radius: 58, inset: 26 },
      laptop: { w: 1500, h: 960, radius: 34, inset: 28 },
      desktop: { w: 1500, h: 1080, radius: 42, inset: 32 },
      tv: { w: 1780, h: 1080, radius: 30, inset: 28 },
    };
    const c = configs[device];
    const maxW = W * .72, maxH = H * .78;
    const scale = Math.min(maxW / c.w, maxH / c.h);
    const dw = c.w * scale, dh = c.h * scale;
    const x = (W - dw) / 2;
    const y = (H - dh) / 2 + (device === "phone" || device === "tablet" ? 0 : 30);

    ctx.save();
    ctx.shadowColor = "rgba(20,18,14,.26)";
    ctx.shadowBlur = 85;
    ctx.shadowOffsetY = 45;
    ctx.fillStyle = device === "tv" ? "#171817" : "#161717";
    roundedRect(ctx, x, y, dw, dh, c.radius * scale);
    ctx.fill();
    ctx.restore();

    let sx = x + c.inset * scale, sy = y + c.inset * scale;
    let sw = dw - c.inset * scale * 2, sh = dh - c.inset * scale * 2;
    if (device === "laptop") { sy += 4 * scale; sh -= 60 * scale; }
    if (device === "desktop") { sh -= 95 * scale; }
    if (device === "tv") { sh -= 38 * scale; }

    ctx.save();
    roundedRect(ctx, sx, sy, sw, sh, Math.max(12, 18 * scale));
    ctx.clip();
    if (imageRef.current) {
      const img = imageRef.current;
      const fit = Math.max(sw / img.width, sh / img.height) * zoom / 100;
      const iw = img.width * fit, ih = img.height * fit;
      const ix = sx + (sw - iw) / 2;
      const iy = sy + (sh - ih) / 2 + offsetY * scale;
      ctx.fillStyle = "#f0efec"; ctx.fillRect(sx, sy, sw, sh);
      ctx.drawImage(img, ix, iy, iw, ih);
    } else {
      const screen = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
      screen.addColorStop(0, "#d6d3cb"); screen.addColorStop(.5, "#f0eee8"); screen.addColorStop(1, "#c5c2b9");
      ctx.fillStyle = screen; ctx.fillRect(sx, sy, sw, sh);
      ctx.fillStyle = "rgba(27,27,24,.55)";
      ctx.textAlign = "center"; ctx.font = "500 26px Arial"; ctx.fillText("YOUR SCREEN", sx + sw / 2, sy + sh / 2 - 10);
      ctx.fillStyle = "rgba(27,27,24,.35)"; ctx.font = "18px Arial"; ctx.fillText("Upload an image to begin", sx + sw / 2, sy + sh / 2 + 28);
    }
    ctx.restore();

    if (device === "phone") {
      ctx.fillStyle = "#090a0a"; roundedRect(ctx, x + dw * .36, y + 16 * scale, dw * .28, 13 * scale, 8 * scale); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.arc(x + dw * .67, y + 22 * scale, 4 * scale, 0, Math.PI * 2); ctx.fill();
    }
    if (device === "tablet") {
      ctx.fillStyle = "#090a0a"; ctx.beginPath(); ctx.arc(x + dw / 2, y + dh - 13 * scale, 5 * scale, 0, Math.PI * 2); ctx.fill();
    }
    if (device === "laptop") {
      ctx.fillStyle = "#a7a8a5"; ctx.beginPath(); ctx.moveTo(x - 55 * scale, y + dh - 2 * scale); ctx.lineTo(x + dw + 55 * scale, y + dh - 2 * scale); ctx.lineTo(x + dw + 125 * scale, y + dh + 34 * scale); ctx.lineTo(x - 125 * scale, y + dh + 34 * scale); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(40,40,38,.22)"; ctx.fillRect(x + dw * .42, y + dh + 3 * scale, dw * .16, 3 * scale);
    }
    if (device === "desktop") {
      ctx.fillStyle = "#a4a5a1"; ctx.fillRect(x + dw * .46, y + dh - 2 * scale, dw * .08, 90 * scale);
      ctx.fillStyle = "#777974"; roundedRect(ctx, x + dw * .34, y + dh + 76 * scale, dw * .32, 22 * scale, 10 * scale); ctx.fill();
    }
    if (device === "tv") {
      ctx.fillStyle = "#252624"; ctx.fillRect(x + dw * .25, y + dh - 2 * scale, dw * .5, 8 * scale);
      ctx.fillStyle = "#171817"; ctx.fillRect(x + dw * .36, y + dh + 2 * scale, dw * .28, 30 * scale);
    }
    ctx.fillStyle = "rgba(25,25,23,.45)";
    ctx.textAlign = "center"; ctx.font = "16px Arial"; ctx.fillText("EXHIBI STUDIO  /  FREE SCREEN MOCKUPS", W / 2, H - 55);
  }

  function upload(file?: File) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setArtwork(String(reader.result));
    reader.readAsDataURL(file);
  }

  function exportImage() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `exhibi-${device}-mockup.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <main className="min-h-screen bg-[#f5f4f0] text-[#171715]">
      <header className="flex h-[68px] items-center justify-between border-b border-black/10 px-5 md:px-8">
        <div className="flex items-center gap-5">
          <a href="/" className="text-[17px] font-semibold tracking-[-.08em]">EXHIBI<span className="font-normal">.</span></a>
          <span className="h-5 w-px bg-black/15" />
          <span className="text-[10px] uppercase tracking-[.18em] text-black/45">Studio / Screen mockups</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-[10px] uppercase tracking-[.16em] text-black/45 sm:block">Free browser tool</span>
          <button onClick={exportImage} className="inline-flex items-center gap-2 rounded-full bg-[#171715] px-4 py-2.5 text-[11px] text-white transition hover:bg-black/75"><ArrowDownToLine size={14}/> Export PNG</button>
        </div>
      </header>

      <div className="grid min-h-[calc(100vh-68px)] lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="border-b border-black/10 bg-[#f9f8f5] p-5 lg:border-b-0 lg:border-r lg:p-6">
          <a href="/" className="mb-8 inline-flex items-center gap-2 text-[10px] uppercase tracking-[.14em] text-black/45 hover:text-black"><ArrowLeft size={13}/> Back to Exhibi</a>
          <div className="mb-7">
            <p className="mb-2 text-[9px] uppercase tracking-[.2em] text-black/40">01 / Device</p>
            <h1 className="mb-4 text-[25px] font-medium tracking-[-.055em]">Choose your screen<span className="font-serif italic">.</span></h1>
            <div className="grid grid-cols-3 gap-2">
              {devices.map((item) => { const Icon = item.icon; return <button key={item.id} onClick={() => setDevice(item.id)} className={`flex flex-col items-center gap-2 rounded-sm border px-2 py-3 text-[10px] transition ${device === item.id ? "border-[#171715] bg-[#171715] text-white" : "border-black/10 bg-white text-black/55 hover:border-black/40"}`}><Icon size={19} strokeWidth={1.5}/>{item.label}</button>; })}
            </div>
          </div>

          <div className="mb-7 border-t border-black/10 pt-6">
            <p className="mb-3 text-[9px] uppercase tracking-[.2em] text-black/40">02 / Your design</p>
            <label className="flex min-h-[116px] cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-black/25 bg-white px-4 py-5 text-center transition hover:border-black/60">
              <ImagePlus size={20} strokeWidth={1.4}/>
              <span className="text-[11px] font-medium">{artwork ? "Replace artwork" : "Upload your screen design"}</span>
              <span className="text-[9px] text-black/40">PNG, JPG or WebP · processed locally</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => upload(e.target.files?.[0])}/>
            </label>
            {artwork && <button onClick={() => setArtwork(null)} className="mt-2 text-[10px] text-black/45 underline underline-offset-4">Remove artwork</button>}
            <div className="mt-5">
              <div className="mb-2 flex justify-between text-[10px]"><label htmlFor="zoom">Image scale</label><span className="text-black/45">{zoom}%</span></div>
              <input id="zoom" type="range" min="70" max="180" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full accent-[#171715]"/>
            </div>
            <div className="mt-4">
              <div className="mb-2 flex justify-between text-[10px]"><label htmlFor="position">Vertical position</label><span className="text-black/45">{offsetY}</span></div>
              <input id="position" type="range" min="-220" max="220" value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} className="w-full accent-[#171715]"/>
            </div>
          </div>

          <div className="mb-7 border-t border-black/10 pt-6">
            <p className="mb-3 text-[9px] uppercase tracking-[.2em] text-black/40">03 / Art direction</p>
            <p className="mb-3 text-[10px]">Background tone</p>
            <div className="grid grid-cols-4 gap-2">
              {backdrops.map((item) => <button key={item.name} title={item.name} aria-label={item.name + " background"} onClick={() => setBackdrop(item)} className={`aspect-square rounded-full border-[3px] transition ${backdrop.name === item.name ? "border-[#171715]" : "border-transparent hover:border-black/20"}`} style={{ backgroundColor: item.value }} />)}
            </div>
            <label className="mt-5 flex items-center justify-between text-[10px]"><span>Show grid overlay</span><input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} className="accent-[#171715]"/></label>
          </div>

          <button onClick={() => { setZoom(100); setOffsetY(0); setBackdrop(backdrops[0]); setShowGrid(false); }} className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[.12em] text-black/45 hover:text-black"><RotateCcw size={12}/> Reset adjustments</button>
          <div className="mt-8 border-t border-black/10 pt-5"><p className="flex items-center gap-2 text-[10px]"><Sparkles size={13}/> Made for considered design.</p><p className="mt-2 text-[9px] leading-relaxed text-black/40">Your images stay in your browser. Nothing is uploaded to a server.</p></div>
        </aside>

        <section className="flex min-h-[640px] flex-col p-4 md:p-8 lg:p-10">
          <div className="mb-4 flex items-center justify-between">
            <div><p className="text-[9px] uppercase tracking-[.2em] text-black/40">Live canvas</p><p className="mt-1 text-[12px]">{devices.find((d) => d.id === device)?.label} presentation</p></div>
            <span className="text-[9px] uppercase tracking-[.16em] text-black/35">2400 × 1800 px</span>
          </div>
          <div className="flex flex-1 items-center justify-center overflow-hidden border border-black/10 bg-[#e5e3dd] p-3 md:p-6">
            <canvas ref={canvasRef} width={2400} height={1800} className="h-auto max-h-[calc(100vh-190px)] w-full max-w-[1100px] object-contain shadow-[0_16px_60px_rgba(0,0,0,.08)]" />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[9px] uppercase tracking-[.14em] text-black/40"><span>Exhibi Studio / 001</span><span>All rendering happens locally</span><button onClick={exportImage} className="text-black underline underline-offset-4">Download high-resolution PNG ↗</button></div>
        </section>
      </div>
    </main>
  );
}
