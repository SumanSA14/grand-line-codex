import { useState } from "react";
import { PageHeader } from "../../components/ui";
import { WantedPoster } from "../../components/WantedPoster";
import { useCharacters } from "../../api";

function proxied(url?: string | null) {
  return url && url.startsWith("https://static.wikia.nocookie.net/")
    ? `/api/img?u=${encodeURIComponent(url)}`
    : url || "";
}

export default function PosterStudio() {
  const all = useCharacters({ sort: "bounty_desc" });
  const [name, setName] = useState("Your Name Here");
  const [epithet, setEpithet] = useState("The Unknown");
  const [bounty, setBounty] = useState(500_000_000);
  const [faction, setFaction] = useState("MARINE");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function pickCharacter(slug: string) {
    const c = all.data?.results.find((x) => x.slug === slug);
    if (!c) { setImageUrl(null); return; }
    setName(c.name);
    setEpithet(c.epithet || "");
    setBounty(c.current_bounty || 0);
    setImageUrl(c.image_url || null);
  }

  async function exportPng() {
    setBusy(true);
    try {
      await (document as any).fonts?.ready;
      const SCALE = 2, W = 440, H = 600;
      const cv = document.createElement("canvas");
      cv.width = W * SCALE; cv.height = H * SCALE;
      const ctx = cv.getContext("2d")!;
      ctx.scale(SCALE, SCALE);
      ctx.textAlign = "center";

      // frame
      ctx.fillStyle = "#14161c"; ctx.fillRect(0, 0, W, H);

      // WANTED banner
      ctx.fillStyle = "#faf7f0"; ctx.font = '64px Anton, sans-serif';
      ctx.fillText("WANTED", W / 2, 58);

      // portrait
      const px = 20, py = 78, pw = W - 40, ph = 392;
      ctx.fillStyle = "#1d2230"; ctx.fillRect(px, py, pw, ph);
      const src = proxied(imageUrl);
      if (src) {
        const img = await loadImage(src).catch(() => null);
        if (img) {
          // cover-fit, top-aligned
          const s = Math.max(pw / img.width, ph / img.height);
          const dw = img.width * s, dh = img.height * s;
          const dx = px + (pw - dw) / 2, dy = py;
          ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
          ctx.drawImage(img, dx, dy, dw, dh);
          ctx.restore();
        } else drawMono();
      } else drawMono();
      function drawMono() {
        const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 3).join("").toUpperCase() || "?";
        ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.font = "120px Anton, sans-serif";
        ctx.fillText(initials, W / 2, py + ph / 2 + 44);
      }
      // name gradient + overlay
      const grad = ctx.createLinearGradient(0, py + ph - 130, 0, py + ph);
      grad.addColorStop(0, "rgba(20,22,28,0)"); grad.addColorStop(1, "rgba(20,22,28,0.92)");
      ctx.fillStyle = grad; ctx.fillRect(px, py + ph - 130, pw, 130);
      ctx.fillStyle = "#fff"; ctx.font = "30px Anton, sans-serif";
      ctx.fillText(fit(ctx, name, pw - 24, "30px Anton, sans-serif"), W / 2, py + ph - 28);
      if (epithet) { ctx.fillStyle = "#e6ddc9"; ctx.font = "italic 16px Manrope, sans-serif"; ctx.fillText(`"${epithet}"`, W / 2, py + ph - 8); }

      // footer
      ctx.fillStyle = "#f3eee2"; ctx.fillRect(0, py + ph, W, H - (py + ph));
      ctx.fillStyle = "#767c8c"; ctx.font = "700 13px Archivo, sans-serif";
      ctx.fillText("D E A D   O R   A L I V E", W / 2, py + ph + 28);
      ctx.fillStyle = "#e23b2e"; ctx.font = "40px Anton, sans-serif";
      ctx.fillText("฿ " + (bounty ? bounty.toLocaleString("en-US") : "???"), W / 2, py + ph + 78);
      ctx.fillStyle = "#767c8c"; ctx.font = "700 12px Archivo, sans-serif";
      ctx.fillText(`${faction.toUpperCase()}   ⚓`, W / 2, py + ph + 104);

      const a = document.createElement("a");
      a.href = cv.toDataURL("image/png");
      a.download = `${name.replace(/\s+/g, "_") || "wanted"}_poster.png`;
      a.click();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader kicker="Marine Print Shop" title="Wanted Poster Studio"
        sub="Forge a bounty poster for any pirate — or yourself — and download it to share." />

      <div className="grid gap-8 md:grid-cols-2">
        <div className="panel space-y-4 p-5">
          <Field label="Base it on a character (optional)">
            <select className="input" onChange={(e) => pickCharacter(e.target.value)} defaultValue="">
              <option value="">— Custom poster —</option>
              {(all.data?.results ?? []).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Pirate name">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={28} />
          </Field>
          <Field label="Epithet / alias">
            <input className="input" value={epithet} onChange={(e) => setEpithet(e.target.value)} maxLength={30} />
          </Field>
          <Field label={`Bounty: ฿${bounty.toLocaleString()}`}>
            <input type="range" min={0} max={6_000_000_000} step={1_000_000}
              value={bounty} onChange={(e) => setBounty(Number(e.target.value))} className="w-full accent-pirate" />
          </Field>
          <Field label="Issued by">
            <div className="flex flex-wrap gap-2">
              {["MARINE", "WORLD GOV", "CROSS GUILD"].map((f) => (
                <button key={f} onClick={() => setFaction(f)}
                  className={`chip border-ink/15 ${faction === f ? "bg-ink text-parchment-50" : "text-ink-soft"}`}>{f}</button>
              ))}
            </div>
          </Field>
          {imageUrl && <button className="btn w-full" onClick={() => setImageUrl(null)}>Use monogram instead</button>}
          <button className="btn btn-primary w-full text-base" onClick={exportPng} disabled={busy}>
            {busy ? "Printing…" : "⬇ Download poster (PNG)"}
          </button>
        </div>

        <div className="flex items-start justify-center">
          <WantedPoster name={name} epithet={epithet} bounty={bounty} imageUrl={imageUrl} size="lg" factionLabel={faction} />
        </div>
      </div>
    </div>
  );
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="font-stamp text-xs font-bold uppercase tracking-wider text-ink-faint">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function fit(ctx: CanvasRenderingContext2D, text: string, maxW: number, font: string): string {
  ctx.font = font;
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
  return t + "…";
}
