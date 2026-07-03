import { useEffect, useState } from "react";
import { useCharacters } from "../../api";
import { PageHeader, Spinner } from "../../components/ui";

const TIERS = [
  { id: "S", color: "#b23a2e" },
  { id: "A", color: "#c2873b" },
  { id: "B", color: "#d4af37" },
  { id: "C", color: "#1f4e5f" },
  { id: "D", color: "#6e5a40" },
];
type Placement = Record<string, string[]>; // tierId|pool -> slugs

const KEY = "glc.tierlist";

export default function TierForge() {
  const all = useCharacters({ sort: "bounty_desc" });
  const [placement, setPlacement] = useState<Placement>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || "null") || {}; } catch { return {}; }
  });
  const [dragSlug, setDragSlug] = useState<string | null>(null);

  const chars = all.data?.results ?? [];
  const nameOf = (slug: string) => chars.find((c) => c.slug === slug)?.name ?? slug;
  const placed = new Set(Object.values(placement).flat());
  const pool = chars.filter((c) => !placed.has(c.slug)).map((c) => c.slug);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(placement)); }, [placement]);

  function drop(tier: string) {
    if (!dragSlug) return;
    setPlacement((prev) => {
      const next: Placement = {};
      for (const [k, v] of Object.entries(prev)) next[k] = v.filter((s) => s !== dragSlug);
      if (tier !== "pool") (next[tier] ||= []).push(dragSlug);
      return next;
    });
    setDragSlug(null);
  }

  function autoSeed() {
    const next: Placement = { S: [], A: [], B: [], C: [], D: [] };
    chars.forEach((c) => {
      const b = c.current_bounty;
      const t = b >= 3e9 ? "S" : b >= 1e9 ? "A" : b >= 3e8 ? "B" : b > 0 ? "C" : "D";
      next[t].push(c.slug);
    });
    setPlacement(next);
  }

  if (all.isLoading) return <Spinner />;

  return (
    <div>
      <PageHeader kicker="Power Rankings" title="Tier-List Forge"
        sub="Drag fighters into tiers and build the ranking you'll defend to the death. Saved to your device."
        right={<div className="flex gap-2">
          <button className="btn" onClick={autoSeed}>⚡ Auto-seed by bounty</button>
          <button className="btn btn-danger" onClick={() => setPlacement({})}>Reset</button>
        </div>} />

      <div className="space-y-2">
        {TIERS.map((t) => (
          <div key={t.id} className="flex items-stretch gap-2"
               onDragOver={(e) => e.preventDefault()} onDrop={() => drop(t.id)}>
            <div className="grid w-14 shrink-0 place-items-center rounded font-display text-2xl font-black text-parchment-50"
                 style={{ background: t.color }}>{t.id}</div>
            <div className="panel-flat flex min-h-[64px] flex-1 flex-wrap content-start gap-1.5 p-2">
              {(placement[t.id] ?? []).map((slug) => (
                <Chip key={slug} name={nameOf(slug)} onDragStart={() => setDragSlug(slug)} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <h2 className="mb-2 mt-6 font-display text-lg font-bold">Pool — drag from here</h2>
      <div className="panel flex min-h-[80px] flex-wrap content-start gap-1.5 p-3"
           onDragOver={(e) => e.preventDefault()} onDrop={() => drop("pool")}>
        {pool.map((slug) => <Chip key={slug} name={nameOf(slug)} onDragStart={() => setDragSlug(slug)} />)}
      </div>
    </div>
  );
}

function Chip({ name, onDragStart }: { name: string; onDragStart: () => void }) {
  return (
    <span draggable onDragStart={onDragStart}
      className="cursor-grab select-none rounded border border-ink/25 bg-parchment-100 px-2 py-1 text-sm font-display shadow-sm active:cursor-grabbing dark:bg-florian-700">
      {name}
    </span>
  );
}
