import { ReactNode, useEffect, useRef, useState } from "react";
import { CANON_LABEL, CANON_STYLE } from "../lib/format";
import { useSpoiler, useLogbook } from "../store";

/** Counts up to a number when it scrolls into view. */
export function CountUp({ to, duration = 1400, className = "", suffix = "", format }: {
  to: number; duration?: number; className?: string; suffix?: string; format?: (n: number) => string;
}) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setN(to); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          const t0 = performance.now();
          const tick = (t: number) => {
            const p = Math.min(1, (t - t0) / duration);
            setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      });
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [to, duration]);
  return <span ref={ref} className={className}>{format ? format(n) : n.toLocaleString()}{suffix}</span>;
}

export function Spinner({ label = "Transmitting…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-ink-faint">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-treasure/30 border-t-treasure" />
      <p className="font-stamp uppercase tracking-widest text-sm">{label}</p>
    </div>
  );
}

export function ErrorBox({ error }: { error: unknown }) {
  return (
    <div className="panel p-6 text-pirate">
      <p className="font-display text-lg">Den Den Mushi disconnected.</p>
      <p className="text-sm text-ink-soft mt-1">
        Couldn't reach the codex. Is the backend running on port 8000?
      </p>
      <pre className="mt-2 text-xs opacity-70">{String((error as Error)?.message ?? error)}</pre>
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="panel-flat p-10 text-center text-ink-faint font-body italic">{children}</div>
  );
}

export function PageHeader({ title, sub, kicker, right }: {
  title: string; sub?: string; kicker?: string; right?: ReactNode;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div>
        {kicker && <p className="eyebrow">{kicker}</p>}
        <h1 className="display mt-2 text-4xl text-ink dark:text-parchment-50 sm:text-6xl">{title}</h1>
        {sub && <p className="lead mt-3 max-w-2xl">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function CanonBadge({ tier }: { tier?: string }) {
  if (!tier) return null;
  return (
    <span className={`chip ${CANON_STYLE[tier] || CANON_STYLE.confirmed}`} title={`Provenance: ${CANON_LABEL[tier]}`}>
      {CANON_LABEL[tier] || tier}
    </span>
  );
}

/**
 * Sea Prism Stone veil: blurs content whose spoiler_chapter is past the user's
 * ceiling, with a tap-to-reveal. When protection is off (or the row is within
 * the ceiling) it just renders the children — but the backend already gates
 * most data, so this mostly guards locally-known spoiler chapters.
 */
export function SpoilerVeil({ chapter, children, label }: {
  chapter?: number; children: ReactNode; label?: string;
}) {
  const { enabled, maxChapter } = useSpoiler();
  const [revealed, setRevealed] = useState(false);
  const isSpoiler = enabled && (chapter ?? 0) > maxChapter;
  if (!isSpoiler || revealed) return <>{children}</>;
  return (
    <span className="spoiler-wrap inline-block align-middle">
      <span className="spoiler-veil">{children}</span>
      <button
        type="button"
        className="spoiler-reveal-btn text-[10px] font-stamp uppercase tracking-wider text-marine-deep"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setRevealed(true); }}
        title={`Sealed — spoils Ch. ${chapter}. Tap to reveal.`}
      >
        🔒 Ch.{chapter}
      </button>
    </span>
  );
}

export function FavButton({ type, slug, name }: { type: string; slug: string; name: string }) {
  const { isFav, toggleFav } = useLogbook();
  const fav = isFav(type, slug);
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFav({ type, slug, name }); }}
      className={`text-lg leading-none transition ${fav ? "text-treasure" : "text-ink-faint hover:text-treasure"}`}
      title={fav ? "Remove from Logbook" : "Add to My Logbook"}
      aria-label="favorite"
    >
      {fav ? "★" : "☆"}
    </button>
  );
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="panel-flat px-3 py-2">
      <p className="font-stamp uppercase tracking-wider text-[10px] text-ink-faint">{label}</p>
      <p className="font-display text-base text-ink dark:text-parchment-50">{value || "—"}</p>
    </div>
  );
}

export function Pill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`chip border-ink/20 text-ink-soft bg-parchment-100/60 dark:text-parchment-200 ${className}`}>{children}</span>;
}
