import { useEffect } from "react";
import { useSpoiler, LATEST } from "../store";

const ARC_MARKS: { ch: number; label: string }[] = [
  { ch: 100, label: "East Blue" },
  { ch: 217, label: "Alabasta" },
  { ch: 302, label: "Skypiea" },
  { ch: 441, label: "Enies Lobby" },
  { ch: 597, label: "Marineford" },
  { ch: 653, label: "Fish-Man Is." },
  { ch: 801, label: "Dressrosa" },
  { ch: 902, label: "Whole Cake" },
  { ch: 1057, label: "Wano" },
  { ch: 1115, label: "Egghead" },
];

export function SpoilerControl({ onClose }: { onClose: () => void }) {
  const sp = useSpoiler();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/60 p-4 pt-20 backdrop-blur-sm" onClick={onClose}>
      <div className="panel w-full max-w-lg animate-fadeup p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <p className="font-stamp uppercase tracking-[0.25em] text-xs text-marine">Sea Prism Stone</p>
            <h2 className="text-2xl font-black">Spoiler Ceiling</h2>
          </div>
          <button className="btn" onClick={onClose}>✕</button>
        </div>
        <p className="mt-2 text-sm text-ink-soft dark:text-parchment-200">
          Tell the codex how far you've sailed. Anything past your position gets sealed behind
          Sea Prism Stone across the entire site.
        </p>

        <label className="mt-4 flex items-center justify-between gap-3 rounded-md border border-ink/20 bg-parchment-100/60 p-3 dark:bg-florian-700/60">
          <span className="font-display text-lg">Spoiler protection</span>
          <button
            onClick={() => sp.setEnabled(!sp.enabled)}
            className={`relative h-7 w-14 rounded-full transition ${sp.enabled ? "bg-marine-deep" : "bg-ink/30"}`}
            aria-pressed={sp.enabled}
          >
            <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-parchment-50 transition ${sp.enabled ? "left-7" : "left-0.5"}`} />
          </button>
        </label>

        <div className={`mt-4 transition ${sp.enabled ? "opacity-100" : "pointer-events-none opacity-40"}`}>
          <div className="flex items-center justify-between">
            <span className="font-stamp uppercase tracking-wider text-xs text-ink-faint">Manga chapter</span>
            <span className="font-display text-2xl font-bold text-marine-deep dark:text-marine-bright">{sp.chapter}</span>
          </div>
          <input
            type="range" min={1} max={LATEST} value={sp.chapter}
            onChange={(e) => sp.setChapter(Number(e.target.value))}
            className="mt-2 w-full accent-marine-deep"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ARC_MARKS.map((m) => (
              <button
                key={m.ch}
                onClick={() => sp.setChapter(m.ch)}
                className={`chip border-ink/20 transition ${sp.chapter === m.ch ? "bg-marine-deep text-parchment-50" : "text-ink-soft hover:bg-parchment-200"}`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-2">
            <span className="font-stamp uppercase tracking-wider text-xs text-ink-faint">Jump to chapter</span>
            <input
              type="number" min={1} max={LATEST} value={sp.chapter}
              onChange={(e) => sp.setChapter(Number(e.target.value))}
              className="input w-28 py-1"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button className="btn btn-primary" onClick={onClose}>Set my Log Pose ⚓</button>
        </div>
      </div>
    </div>
  );
}
