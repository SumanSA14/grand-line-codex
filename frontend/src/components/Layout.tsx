import { ReactNode, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useSpoiler, useTheme } from "../store";
import { SpoilerControl } from "./SpoilerControl";
import { CommandPalette } from "./CommandPalette";

const PRIMARY = [
  { to: "/characters", label: "Characters" },
  { to: "/devil-fruits", label: "Devil Fruits" },
  { to: "/crews", label: "Crews" },
  { to: "/bounties", label: "Bounties" },
];

const MORE = [
  { to: "/gallery", label: "Gallery" },
  { to: "/persona", label: "Which character are you?" },
  { to: "/showdown", label: "⚔️ Crew vs Villain" },
  { to: "/sagas", label: "Arcs & Sagas" },
  { to: "/timeline", label: "Timeline" },
  { to: "/haki", label: "Haki" },
  { to: "/swords", label: "Swords" },
  { to: "/races", label: "Races" },
  { to: "/glossary", label: "Glossary" },
  { to: "/cover-stories", label: "Cover Stories" },
];

const TOOLS = [
  { to: "/tools/compare", label: "⚔️ Compare" },
  { to: "/tools/graph", label: "🕸️ Bonds of the Sea" },
  { to: "/tools/tier", label: "📊 Tier-List Forge" },
  { to: "/tools/crew", label: "🏴‍☠️ Crew Builder" },
  { to: "/tools/poster", label: "📜 Wanted Poster Studio" },
];

const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];

export function Layout({ children }: { children: ReactNode }) {
  const [showSpoiler, setShowSpoiler] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const sp = useSpoiler();
  const { dark, toggle } = useTheme();
  const loc = useLocation();

  useEffect(() => { setMenuOpen(false); setOpen(null); }, [loc.pathname]);

  // scroll-progress bar (imperative, no re-render) + condensing header
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const h = document.documentElement.scrollHeight - window.innerHeight;
        if (barRef.current) barRef.current.style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`;
        setScrolled((s) => (s !== y > 24 ? y > 24 : s));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener("scroll", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    let buf: string[] = [];
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setShowSearch(true); }
      buf = [...buf, e.key].slice(-KONAMI.length);
      if (buf.join(",") === KONAMI.join(",")) document.documentElement.classList.toggle("gear5");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isLanding = loc.pathname === "/" || loc.pathname === "/world";

  return (
    <div className="min-h-screen">
      <div className="ambient" aria-hidden />
      <div ref={barRef} className="scroll-bar fixed left-0 top-0 z-[60] h-[3px] w-full origin-left scale-x-0 bg-gradient-to-r from-pirate via-treasure to-marine" aria-hidden />
      <header className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-all duration-300 dark:border-white/10 dark:bg-florian-900/80 ${scrolled ? "border-ink/10 bg-parchment-100/90 shadow-card" : "border-ink/[0.07] bg-parchment-100/80"}`}>
        <div className={`mx-auto flex max-w-[1500px] items-center px-5 transition-all duration-300 lg:px-10 ${scrolled ? "h-14" : "h-16"}`}>
          {/* wordmark — small, letter-spaced, OSSA style */}
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-ink text-[15px] text-parchment-50 dark:bg-pirate">⚓</span>
            <span className="font-stamp text-[13px] font-extrabold uppercase leading-none tracking-[0.2em]">
              Grand&nbsp;Line<span className="text-pirate"> Codex</span>
            </span>
          </Link>

          {/* centered nav */}
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex">
            {PRIMARY.map((n) => <NavItem key={n.to} {...n} />)}
            <NavItem to="/world" label="Grand Line" />
            <Dropdown label="More" items={MORE} open={open === "more"} setOpen={(v) => setOpen(v ? "more" : null)} />
            <Dropdown label="Tools" items={TOOLS} open={open === "tools"} setOpen={(v) => setOpen(v ? "tools" : null)} />
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <button onClick={() => setShowSearch(true)} className="grid h-9 w-9 place-items-center rounded-full text-base text-ink-soft transition hover:bg-ink/5 dark:text-parchment-200 dark:hover:bg-white/5" title="Search (Ctrl/Cmd-K)">🔍</button>
            <button onClick={toggle} className="grid h-9 w-9 place-items-center rounded-full text-base text-ink-soft transition hover:bg-ink/5 dark:text-parchment-200 dark:hover:bg-white/5" title="Toggle theme">{dark ? "☀️" : "🌙"}</button>
            <button
              onClick={() => setShowSpoiler(true)}
              className={`hidden h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold uppercase tracking-wide transition sm:inline-flex ${sp.enabled ? "bg-pirate/10 text-pirate" : "text-ink-soft hover:bg-ink/5 dark:text-parchment-200 dark:hover:bg-white/5"}`}
              title="Set your spoiler ceiling"
            >
              🏴 {sp.enabled ? `Ch.${sp.chapter}` : "No-Spoiler"}
            </button>
            <Link to="/world" className="ml-1 hidden h-9 items-center rounded-full bg-ink px-4 text-xs font-bold uppercase tracking-wide text-parchment-50 transition hover:bg-black dark:bg-pirate sm:inline-flex">
              Set sail ▸
            </Link>
            <button className="grid h-9 w-9 place-items-center rounded-full text-lg text-ink-soft transition hover:bg-ink/5 dark:text-parchment-200 lg:hidden" onClick={() => setMenuOpen((m) => !m)} title="Menu">☰</button>
          </div>
        </div>

        {/* mobile menu */}
        {menuOpen && (
          <div className="border-t border-ink/[0.07] px-5 py-3 dark:border-white/10 lg:hidden">
            <div className="grid grid-cols-2 gap-1">
              {[...PRIMARY, { to: "/world", label: "Grand Line" }, ...MORE, { to: "/quiz", label: "Daily Quiz" }, { to: "/logbook", label: "My Logbook" }, ...TOOLS].map((n) => (
                <NavLink key={n.to} to={n.to} className="rounded-lg px-2.5 py-2 text-sm font-medium hover:bg-ink/5 dark:hover:bg-white/5">
                  {n.label}
                </NavLink>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <button onClick={() => { setMenuOpen(false); setShowSpoiler(true); }} className="btn flex-1">🏴 {sp.enabled ? `Ch.${sp.chapter}` : "No-Spoiler"}</button>
              <button onClick={() => setShowSearch(true)} className="btn flex-1">🔍 Search</button>
            </div>
          </div>
        )}
      </header>

      <main className={isLanding ? "" : "mx-auto max-w-[1400px] px-5 py-10 lg:px-10"}>
        <div key={loc.pathname} className={isLanding ? "" : "page-enter"}>{children}</div>
      </main>

      <footer className="mt-24 border-t border-ink/[0.07] bg-parchment-100 dark:border-white/10 dark:bg-florian-900">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center gap-2 px-5 py-12 text-center text-sm text-ink-faint">
          <span className="font-stamp text-base font-extrabold uppercase tracking-[0.22em] text-ink dark:text-parchment-100">Grand Line Codex</span>
          <p>A fan-made One Piece encyclopedia · charted through the New World.</p>
          <p className="max-w-xl text-xs leading-relaxed">
            One Piece © Eiichiro Oda / Shueisha / Toei. Not affiliated. Character images are hot-linked from the
            community wiki (proxied at runtime, never permanently rehosted) and remain © their owners.
          </p>
        </div>
      </footer>

      {showSpoiler && <SpoilerControl onClose={() => setShowSpoiler(false)} />}
      {showSearch && <CommandPalette onClose={() => setShowSearch(false)} />}
    </div>
  );
}

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `nav-underline relative rounded-full px-3 py-1.5 text-[13px] font-semibold transition ${
          isActive ? "active text-pirate" : "text-ink-soft hover:text-ink dark:text-parchment-200 dark:hover:text-white"
        }`
      }
    >
      {label}
    </NavLink>
  );
}

function Dropdown({ label, items, open, setOpen }: {
  label: string; items: { to: string; label: string }[]; open: boolean; setOpen: (v: boolean) => void;
}) {
  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
    >
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-ink-soft transition hover:text-ink dark:text-parchment-200 dark:hover:text-white"
      >
        {label} ▾
      </button>
      {open && (
        <div className="pop-in absolute left-1/2 top-full z-50 w-56 -translate-x-1/2 rounded-2xl border border-ink/[0.07] bg-parchment-50/95 p-1.5 shadow-lift backdrop-blur-md dark:border-white/10 dark:bg-florian-800/95">
          {items.map((t) => (
            <NavLink key={t.to} to={t.to} className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-ink/5 dark:hover:bg-white/5">
              {t.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}
