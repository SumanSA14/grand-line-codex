import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCharacters } from "../api";
import { PageHeader, Spinner, ErrorBox } from "../components/ui";
import { CharacterImage } from "../components/CharacterImage";
import { berryShort } from "../lib/format";
import type { CharacterCard } from "../types";

const MAX_CREW = 5;

// iconic antagonists to headline the fight (matched against the roster by name)
const VILLAINS = [
  /kaido/i, /charlotte linlin|big mom/i, /marshall d\.? teach|blackbeard/i, /sakazuki|akainu/i,
  /crocodile/i, /doflamingo/i, /rob lucci/i, /magellan/i, /charlotte katakuri/i, /^enel/i,
  /arlong/i, /gecko moria/i, /caesar/i, /^kuro/i, /wapol/i, /kizaru|borsalino/i, /^kurohige/i,
];

function powerOf(c: CharacterCard): number {
  const b = c.current_bounty || 0;
  const bountyScore = b > 0 ? Math.sqrt(b / 1_000_000) * 2.2 : 60; // no bounty ⇒ assume notable (Marines etc.)
  let p = 30 + bountyScore;
  if (c.devil_fruit_type === "Logia") p += 18;
  else if (c.devil_fruit_type === "Zoan") p += 14;
  else if (c.devil_fruit_type === "Paramecia") p += 12;
  if (c.epithet) p += 4;
  if (c.status === "deceased") p -= 5;
  return Math.max(20, Math.round(p));
}

function crewPower(crew: CharacterCard[]): number {
  if (!crew.length) return 0;
  const base = crew.reduce((s, c) => s + powerOf(c), 0);
  const teamwork = 1 + 0.03 * (crew.length - 1); // up to +12% for a full crew
  let bonus = 0;
  if (crew.some((c) => c.devil_fruit_type === "Logia")) bonus += 12; // an untouchable element user
  if (crew.some((c) => (c.current_bounty || 0) >= 1_000_000_000)) bonus += 14; // a genuine heavy-hitter
  const types = new Set(crew.map((c) => c.devil_fruit_type).filter(Boolean));
  bonus += types.size * 4; // diverse powers
  return Math.round(base * teamwork + bonus);
}

function verdict(crew: CharacterCard[], villain: CharacterCard) {
  const cp = crewPower(crew);
  const vp = Math.round(powerOf(villain) * 3.2); // a top villain ≈ a serious crew
  const ratio = cp / (vp || 1);
  const jitter = 0.9 + Math.random() * 0.2;
  const r = ratio * jitter;
  let tier: "rout" | "win" | "narrow" | "loss" | "crush";
  if (r >= 1.4) tier = "rout";
  else if (r >= 1.08) tier = "win";
  else if (r >= 0.92) tier = "narrow";
  else if (r >= 0.65) tier = "loss";
  else tier = "crush";

  const star = [...crew].sort((a, b) => powerOf(b) - powerOf(a))[0];
  const logia = crew.find((c) => c.devil_fruit_type === "Logia");
  const heavy = crew.find((c) => (c.current_bounty || 0) >= 1_000_000_000);
  const won = tier === "rout" || tier === "win" || tier === "narrow";

  const lines: Record<typeof tier, string> = {
    rout: `A total rout. ${star?.name ?? "Your captain"} didn't even need the whole crew — ${villain.name} was overwhelmed before the smoke cleared.`,
    win: `Victory! ${heavy?.name ?? star?.name} spearheaded the assault${logia ? `, while ${logia.name} shrugged off everything ${villain.name} threw back` : ""}. The crew stands tall.`,
    narrow: `By a hair. ${villain.name} nearly broke the crew, but ${star?.name ?? "your fighters"} landed the final blow with the deck in splinters.`,
    loss: `Not enough. ${villain.name} weathered the assault and cut the crew down — you'll need more firepower.`,
    crush: `Crushed. ${villain.name} barely noticed. Bring Emperors next time, not deckhands.`,
  };
  return { cp, vp, tier, won, line: lines[tier] };
}

const TIER_STYLE: Record<string, { label: string; cls: string; emoji: string }> = {
  rout: { label: "Flawless Victory", cls: "text-marine-deep", emoji: "🏆" },
  win: { label: "Victory", cls: "text-marine-deep", emoji: "⚔️" },
  narrow: { label: "Narrow Win", cls: "text-treasure-gold", emoji: "😤" },
  loss: { label: "Defeat", cls: "text-pirate", emoji: "💀" },
  crush: { label: "Annihilated", cls: "text-pirate", emoji: "☠️" },
};

export default function Showdown() {
  const q = useCharacters({ sort: "bounty_desc" });
  const all = q.data?.results ?? [];

  const villainPool = useMemo(
    () => all.filter((c) => VILLAINS.some((re) => re.test(c.name))),
    [all],
  );
  const [villain, setVillain] = useState<CharacterCard | null>(null);
  const [crew, setCrew] = useState<CharacterCard[]>([]);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<ReturnType<typeof verdict> | null>(null);

  const pickVillain = () => {
    const pool = villainPool.length ? villainPool : all.slice(0, 30);
    if (!pool.length) return;
    setVillain(pool[Math.floor(Math.random() * pool.length)]);
    setResult(null);
  };
  // pick an initial villain once data arrives
  useEffect(() => {
    if (villain || !all.length) return;
    const pool = villainPool.length ? villainPool : all.slice(0, 30);
    if (pool.length) setVillain(pool[Math.floor(Math.random() * pool.length)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all.length, villainPool.length]);

  const filtered = useMemo(() => {
    const ql = query.trim().toLowerCase();
    return all
      .filter((c) => c.slug !== villain?.slug && !crew.some((m) => m.slug === c.slug))
      .filter((c) => !ql || c.name.toLowerCase().includes(ql) || c.epithet?.toLowerCase().includes(ql))
      .slice(0, 60);
  }, [all, query, villain, crew]);

  function toggle(c: CharacterCard) {
    setResult(null);
    setCrew((prev) => {
      if (prev.some((m) => m.slug === c.slug)) return prev.filter((m) => m.slug !== c.slug);
      if (prev.length >= MAX_CREW) return prev;
      return [...prev, c];
    });
  }

  if (q.isLoading) return <Spinner label="Summoning challengers…" />;
  if (q.error) return <ErrorBox error={q.error} />;

  const cp = crewPower(crew);
  const vp = villain ? Math.round(powerOf(villain) * 3.2) : 0;
  const pct = vp ? Math.min(100, (cp / (cp + vp)) * 100) : 0;
  const ts = result ? TIER_STYLE[result.tier] : null;

  return (
    <div>
      <PageHeader kicker="War Games" title="Crew vs Villain"
        sub="A challenger appears. Assemble a crew of up to five and see if they can win." />

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* ===== VILLAIN ===== */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="panel overflow-hidden">
            <div className="relative aspect-[3/4] bg-florian-800">
              {villain && <CharacterImage src={villain.image_url} name={villain.name} />}
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
              <div className="absolute left-0 top-0 m-3 rounded-full bg-pirate px-3 py-1 font-stamp text-[11px] font-bold uppercase tracking-widest text-white">
                ⚠ Challenger
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4 text-parchment-50">
                <p className="font-display text-2xl font-extrabold leading-tight">{villain?.name}</p>
                {villain?.epithet && <p className="text-sm italic text-parchment-200">"{villain.epithet}"</p>}
                <p className="nums mt-1 font-poster text-xl text-treasure-light">{berryShort(villain?.current_bounty ?? 0)}</p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 p-3">
              <span className="font-stamp text-xs font-bold uppercase tracking-widest text-ink-faint">Threat</span>
              <span className="nums font-poster text-lg text-pirate">{vp}</span>
            </div>
          </div>
          <button onClick={pickVillain} className="btn mt-3 w-full">🎲 New challenger</button>
        </div>

        {/* ===== CREW BUILDER ===== */}
        <div>
          {/* crew slots + power */}
          <div className="panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-lg font-extrabold">Your crew <span className="text-ink-faint">({crew.length}/{MAX_CREW})</span></p>
              <div className="flex items-center gap-2">
                {crew.length > 0 && <button onClick={() => { setCrew([]); setResult(null); }} className="btn h-9">Clear</button>}
                <button onClick={() => villain && setResult(verdict(crew, villain))} disabled={!crew.length || !villain}
                  className="btn btn-primary h-9">⚔️ Battle!</button>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {Array.from({ length: MAX_CREW }).map((_, i) => {
                const m = crew[i];
                return (
                  <div key={i} className={`relative aspect-[3/4] overflow-hidden rounded-xl border ${m ? "border-marine/40" : "border-dashed border-ink/20"}`}>
                    {m ? (
                      <button onClick={() => toggle(m)} title={`Remove ${m.name}`} className="group h-full w-full">
                        <CharacterImage src={m.image_url} name={m.name} />
                        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
                        <span className="absolute inset-x-0 bottom-0 p-1 text-center font-display text-[10px] font-bold text-white line-clamp-1">{m.name.split(/\s+/).pop()}</span>
                        <span className="absolute right-1 top-1 hidden rounded-full bg-pirate px-1.5 text-[10px] text-white group-hover:block">✕</span>
                      </button>
                    ) : (
                      <div className="grid h-full place-items-center text-2xl text-ink-faint/40">＋</div>
                    )}
                  </div>
                );
              })}
            </div>
            {/* power bar */}
            <div className="mt-4">
              <div className="mb-1 flex items-center justify-between font-stamp text-[11px] font-bold uppercase tracking-widest">
                <span className="text-marine-deep">Crew {cp}</span>
                <span className="text-pirate">Villain {vp}</span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-parchment-200">
                <div className="h-full bg-marine transition-[width] duration-300" style={{ width: `${pct}%` }} />
                <div className="h-full flex-1 bg-pirate/70" />
              </div>
            </div>
          </div>

          {/* result */}
          {result && ts && (
            <div className="panel mt-4 animate-fadeup p-5 text-center">
              <div className="text-5xl">{ts.emoji}</div>
              <p className={`mt-2 font-poster text-3xl ${ts.cls}`}>{ts.label}</p>
              <p className="mx-auto mt-2 max-w-xl text-ink-soft">{result.line}</p>
              <p className="mt-3 font-stamp text-xs uppercase tracking-widest text-ink-faint">Crew {result.cp} · Villain {result.vp}</p>
            </div>
          )}

          {/* picker */}
          <div className="panel mt-4 p-4">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a fighter to recruit…" className="input" />
            <div className="mt-3 grid max-h-[46vh] grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4 lg:grid-cols-6">
              {filtered.map((c) => (
                <button key={c.slug} onClick={() => toggle(c)} disabled={crew.length >= MAX_CREW}
                  className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-ink/10 transition hover:-translate-y-0.5 hover:border-marine disabled:opacity-40">
                  <CharacterImage src={c.image_url} name={c.name} />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-1 text-center font-display text-[10px] font-bold text-white line-clamp-1">{c.name.split(/\s+/).pop()}</span>
                  <span className="absolute right-1 top-1 nums rounded bg-black/50 px-1 text-[9px] text-treasure-light">{powerOf(c)}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-center text-xs text-ink-faint">
              Prefer <Link to="/bounties" className="codex-link">the heavy hitters</Link> — a crew of deckhands won't dent an Emperor.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
