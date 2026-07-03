import { useEffect, useMemo, useState } from "react";
import { IslandScene } from "./IslandScene";
import type { IslandCard } from "../types";

const SKY: Record<string, string> = {
  East_Blue: "linear-gradient(#ffe2b0,#2f86b8)", Grand_Line: "linear-gradient(#bdeaff,#1f6f9c)",
  Sky: "linear-gradient(#eaf7ff,#7fb8e0)", Calm_Belt: "linear-gradient(#dfeef0,#123a44)",
  New_World: "linear-gradient(#f3c7a0,#3a2350)", Other: "linear-gradient(#cfeaf5,#1f6f9c)",
};
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

export function NameThatIsland({ islands, onClose }: { islands: IslandCard[]; onClose: () => void }) {
  const pool = useMemo(() => islands.filter((i) => i.description), [islands]);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [asked, setAsked] = useState(0);

  const quiz = useMemo(() => {
    if (pool.length < 4) return null;
    const answer = pool[Math.floor(Math.random() * pool.length)];
    const distractors = shuffle(pool.filter((i) => i.slug !== answer.slug)).slice(0, 3);
    return { answer, options: shuffle([answer, ...distractors]) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, pool]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!quiz) return null;
  const { answer, options } = quiz;

  function choose(slug: string) {
    if (picked) return;
    setPicked(slug);
    setAsked((a) => a + 1);
    if (slug === answer.slug) { setScore((s) => s + 1); setStreak((s) => s + 1); }
    else setStreak(0);
  }
  function next() { setPicked(null); setRound((r) => r + 1); }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="panel w-full max-w-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-ink/10 bg-ink px-4 py-3 text-parchment-50 dark:border-white/10">
          <div>
            <p className="font-poster text-lg leading-none">🎮 Name That Island</p>
            <p className="font-stamp text-[11px] uppercase tracking-widest text-treasure-light">Score {score}/{asked} · streak {streak}🔥</p>
          </div>
          <button className="btn h-8 border-white/30 bg-white/10 text-parchment-50" onClick={onClose}>✕</button>
        </div>

        {/* the scene to guess */}
        <div className="relative h-52 w-full" style={{ background: SKY[answer.region] || SKY.Other }}>
          <div className="absolute inset-x-0 bottom-0 top-6"><IslandScene island={answer} /></div>
          {picked && (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/55 backdrop-blur-sm">
              <p className="font-poster text-3xl text-white">{answer.name}</p>
            </div>
          )}
        </div>

        <div className="p-4">
          <p className="mb-2 text-center font-display text-lg font-bold">Which island is this?</p>
          <div className="grid grid-cols-2 gap-2">
            {options.map((o) => {
              const isAns = o.slug === answer.slug;
              const isPicked = picked === o.slug;
              const cls = !picked ? "border-ink/15 hover:bg-ink/5 dark:border-white/10 dark:hover:bg-white/5"
                : isAns ? "border-marine bg-marine/15 text-marine-deep"
                : isPicked ? "border-pirate bg-pirate/15 text-pirate" : "border-ink/10 opacity-60";
              return (
                <button key={o.slug} disabled={!!picked} onClick={() => choose(o.slug)}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${cls}`}>
                  {o.name}{picked && isAns ? " ✓" : picked && isPicked ? " ✗" : ""}
                </button>
              );
            })}
          </div>
          {picked && (
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-sm text-ink-soft dark:text-parchment-200">{answer.climate_or_type} · {answer.region.replace(/_/g, " ")}</p>
              <button className="btn btn-primary" onClick={next}>Next ▸</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
