import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSearch } from "../api";

const TYPE_ROUTE: Record<string, string> = {
  character: "/characters",
  "devil-fruit": "/devil-fruits",
  crew: "/crews",
  island: "/islands",
  glossary: "/glossary",
};
const TYPE_ICON: Record<string, string> = {
  character: "🏴‍☠️",
  "devil-fruit": "🍥",
  crew: "⚓",
  island: "🏝️",
  glossary: "📖",
};

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { data, isFetching } = useSearch(q);
  const results = data?.results ?? [];

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => { setActive(0); }, [q]);

  function go(i: number) {
    const hit = results[i];
    if (!hit) return;
    const base = TYPE_ROUTE[hit.type] ?? "/";
    navigate(hit.type === "glossary" ? `/glossary#${hit.slug}` : `${base}/${hit.slug}`);
    onClose();
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); go(active); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/60 p-4 pt-24 backdrop-blur-sm" onClick={onClose}>
      <div className="panel w-full max-w-xl animate-fadeup overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-ink/15 px-4 py-3">
          <span className="text-2xl animate-ringshake" title="Den Den Mushi">🐌</span>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder="Call the Den Den Mushi… search characters, fruits, crews, islands"
            className="w-full bg-transparent text-lg outline-none placeholder-ink/40 dark:placeholder-parchment-100/40"
          />
          <kbd className="hidden sm:block rounded border border-ink/20 px-1.5 text-xs text-ink-faint">esc</kbd>
        </div>
        <div className="max-h-80 overflow-y-auto">
          {q && results.length === 0 && !isFetching && (
            <p className="px-4 py-6 text-center text-ink-faint italic">No transmissions found for "{q}".</p>
          )}
          {!q && (
            <p className="px-4 py-6 text-center text-ink-faint italic">Start typing to tune the frequency…</p>
          )}
          {results.map((hit, i) => (
            <button
              key={`${hit.type}-${hit.slug}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(i)}
              className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition ${i === active ? "bg-marine-deep/10 dark:bg-marine-bright/10" : ""}`}
            >
              <span className="text-xl">{TYPE_ICON[hit.type] ?? "•"}</span>
              <span className="flex-1">
                <span className="font-display font-semibold text-ink dark:text-parchment-50">{hit.name}</span>
                {hit.sub && <span className="ml-2 text-xs text-ink-faint">{hit.sub}</span>}
              </span>
              <span className="font-stamp text-[10px] uppercase tracking-wider text-ink-faint">{hit.type.replace("-", " ")}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
