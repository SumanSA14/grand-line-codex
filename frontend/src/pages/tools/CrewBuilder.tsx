import { useState } from "react";
import { useCharacters } from "../../api";
import { berry, berryShort, DF_TYPE_STYLE } from "../../lib/format";
import { PageHeader, Spinner } from "../../components/ui";
import { CharacterImage } from "../../components/CharacterImage";

const ROLES = ["Captain", "Swordsman", "Navigator", "Cook", "Doctor", "Sniper", "Shipwright", "Musician", "Archaeologist", "Helmsman"];

function proxied(url?: string | null) {
  return url && url.startsWith("https://static.wikia.nocookie.net/")
    ? `/api/img?u=${encodeURIComponent(url)}` : url || "";
}

export default function CrewBuilder() {
  const all = useCharacters({ sort: "name_asc" });
  const [crew, setCrew] = useState<Record<string, string>>({});
  const [name, setName] = useState("The Dream Pirates");
  const [busy, setBusy] = useState(false);
  const chars = all.data?.results ?? [];
  const byslug = (s: string) => chars.find((c) => c.slug === s);

  const filledRoles = ROLES.filter((r) => crew[r]);
  const members = filledRoles.map((r) => ({ role: r, c: byslug(crew[r])! })).filter((m) => m.c);
  const totalBounty = members.reduce((acc, m) => acc + (m.c.current_bounty ?? 0), 0);
  const dfTypes = new Set(members.map((m) => m.c.devil_fruit_type).filter(Boolean));
  const gaps = ROLES.filter((r) => !crew[r]);

  async function downloadWall() {
    if (!members.length) return;
    setBusy(true);
    try {
      await (document as any).fonts?.ready;
      const SCALE = 2, cols = Math.min(5, members.length), rows = Math.ceil(members.length / cols);
      const cellW = 220, cellH = 280, pad = 24, headH = 92, footH = 56;
      const W = cols * cellW + pad * 2, H = headH + rows * cellH + footH;
      const cv = document.createElement("canvas");
      cv.width = W * SCALE; cv.height = H * SCALE;
      const ctx = cv.getContext("2d")!; ctx.scale(SCALE, SCALE); ctx.textAlign = "center";

      ctx.fillStyle = "#14161c"; ctx.fillRect(0, 0, W, H);
      // header
      ctx.fillStyle = "#fff"; ctx.font = "34px Anton, sans-serif";
      ctx.fillText(name.toUpperCase(), W / 2, 50);
      ctx.fillStyle = "#e23b2e"; ctx.font = "700 14px Archivo, sans-serif";
      ctx.fillText(`COMBINED BOUNTY  ฿${totalBounty.toLocaleString("en-US")}`, W / 2, 76);

      await Promise.all(members.map(async (m, i) => {
        const cx = pad + (i % cols) * cellW, cy = headH + Math.floor(i / cols) * cellH;
        const ix = cx + 8, iy = cy + 8, iw = cellW - 16, ih = 196;
        ctx.fillStyle = "#1d2230"; ctx.fillRect(ix, iy, iw, ih);
        const src = proxied(m.c.image_url);
        if (src) {
          const img = await loadImage(src).catch(() => null);
          if (img) {
            const s = Math.max(iw / img.width, ih / img.height);
            ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
            ctx.drawImage(img, ix + (iw - img.width * s) / 2, iy, img.width * s, img.height * s);
            ctx.restore();
          }
        }
        ctx.fillStyle = "#e0a52a"; ctx.font = "700 11px Archivo, sans-serif";
        ctx.fillText(m.role.toUpperCase(), cx + cellW / 2, cy + ih + 28);
        ctx.fillStyle = "#fff"; ctx.font = "16px Anton, sans-serif";
        ctx.fillText(fit(ctx, m.c.name, cellW - 16, "16px Anton, sans-serif"), cx + cellW / 2, cy + ih + 48);
        ctx.fillStyle = "#9aa0ae"; ctx.font = "700 12px Archivo, sans-serif";
        ctx.fillText(berryShort(m.c.current_bounty), cx + cellW / 2, cy + ih + 66);
      }));

      ctx.fillStyle = "#767c8c"; ctx.font = "700 12px Archivo, sans-serif";
      ctx.fillText("⚓  GRAND LINE CODEX  ·  STRAW-HAT GRAND FLEET", W / 2, H - 22);

      const a = document.createElement("a");
      a.href = cv.toDataURL("image/png");
      a.download = `${name.replace(/\s+/g, "_")}_crew.png`;
      a.click();
    } finally { setBusy(false); }
  }

  if (all.isLoading) return <Spinner />;

  return (
    <div>
      <PageHeader kicker="Assemble your nakama" title="Crew Builder"
        sub="Fill every role to forge your dream crew — then download the poster wall to share." />

      <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
        {/* role pickers */}
        <div className="space-y-3">
          <input className="input font-display text-lg font-bold" value={name} onChange={(e) => setName(e.target.value)} placeholder="Crew name" />
          {ROLES.map((role) => {
            const c = crew[role] ? byslug(crew[role]) : null;
            return (
              <div key={role} className="panel flex items-center gap-3 p-2.5">
                <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-florian-700">
                  <CharacterImage src={c?.image_url} name={c?.name || role} monoSize="text-base" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-stamp text-[10px] font-bold uppercase tracking-wider text-pirate">{role}</p>
                  <select className="input mt-0.5 h-9 py-1 text-sm" value={crew[role] ?? ""}
                    onChange={(e) => setCrew({ ...crew, [role]: e.target.value })}>
                    <option value="">— empty seat —</option>
                    {chars.map((ch) => <option key={ch.slug} value={ch.slug}>{ch.name}</option>)}
                  </select>
                </div>
              </div>
            );
          })}
        </div>

        {/* poster wall */}
        <div>
          <div className="panel overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 bg-ink p-4 text-parchment-50 dark:border-white/10">
              <div>
                <p className="font-poster text-2xl leading-none">{name || "Your Crew"}</p>
                <p className="font-stamp text-xs uppercase tracking-widest text-treasure-light">{members.length} / {ROLES.length} aboard</p>
              </div>
              <div className="text-right">
                <p className="nums font-poster text-2xl text-pirate">{berry(totalBounty)}</p>
                <p className="font-stamp text-[10px] uppercase tracking-widest text-parchment-200/70">combined bounty</p>
              </div>
            </div>

            {members.length === 0 ? (
              <p className="p-10 text-center italic text-ink-faint">Assign crewmates to build your poster wall.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4">
                {members.map((m) => (
                  <div key={m.role} className="overflow-hidden rounded-xl border border-ink/10 bg-florian-800 dark:border-white/10">
                    <div className="relative aspect-[3/4]">
                      <CharacterImage src={m.c.image_url} name={m.c.name} />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-2">
                        <p className="font-stamp text-[9px] font-bold uppercase tracking-wider text-treasure-light">{m.role}</p>
                        <p className="font-display text-sm font-extrabold leading-tight text-white line-clamp-1">{m.c.name}</p>
                        <p className="nums font-poster text-xs text-pirate">{berryShort(m.c.current_bounty)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button className="btn btn-primary" onClick={downloadWall} disabled={busy || !members.length}>
              {busy ? "Rendering…" : "⬇ Download crew poster wall"}
            </button>
            <span className="text-sm text-ink-faint">Devil Fruit spread: {[...dfTypes].join(", ") || "none"}</span>
            {gaps.length > 0 && <span className="text-sm text-pirate">⚠ Missing: {gaps.join(", ")}</span>}
            {gaps.length === 0 && <span className="text-sm text-marine">✓ A full crew — set sail!</span>}
          </div>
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

function fit(ctx: CanvasRenderingContext2D, text: string, maxW: number, font: string): string {
  ctx.font = font;
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
  return t + "…";
}
