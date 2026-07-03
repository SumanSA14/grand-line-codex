import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";

const NO_CEILING = 10_000_000;
const LATEST_CHAPTER = 1122;

// ---------------------------------------------------------------------------
// Spoiler ceiling ("Sea Prism Stone") — persisted to localStorage
// ---------------------------------------------------------------------------
interface SpoilerState {
  enabled: boolean;
  chapter: number;
  episode: number;
  setEnabled: (v: boolean) => void;
  setChapter: (n: number) => void;
  setEpisode: (n: number) => void;
  /** chapter ceiling to send to the API (huge when protection is off) */
  maxChapter: number;
}

const SpoilerCtx = createContext<SpoilerState | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function SpoilerProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabledState] = useState<boolean>(() => load("glc.spoiler.enabled", false));
  const [chapter, setChapterState] = useState<number>(() => load("glc.spoiler.chapter", LATEST_CHAPTER));
  const [episode, setEpisodeState] = useState<number>(() => load("glc.spoiler.episode", 1130));

  useEffect(() => { localStorage.setItem("glc.spoiler.enabled", JSON.stringify(enabled)); }, [enabled]);
  useEffect(() => { localStorage.setItem("glc.spoiler.chapter", JSON.stringify(chapter)); }, [chapter]);
  useEffect(() => { localStorage.setItem("glc.spoiler.episode", JSON.stringify(episode)); }, [episode]);

  const value: SpoilerState = {
    enabled,
    chapter,
    episode,
    setEnabled: setEnabledState,
    setChapter: (n) => setChapterState(Math.max(1, Math.min(LATEST_CHAPTER, n || 1))),
    setEpisode: (n) => setEpisodeState(Math.max(1, n || 1)),
    maxChapter: enabled ? chapter : NO_CEILING,
  };
  return <SpoilerCtx.Provider value={value}>{children}</SpoilerCtx.Provider>;
}

export function useSpoiler(): SpoilerState {
  const ctx = useContext(SpoilerCtx);
  if (!ctx) throw new Error("useSpoiler must be used within SpoilerProvider");
  return ctx;
}

export const LATEST = LATEST_CHAPTER;

// ---------------------------------------------------------------------------
// My Logbook — favorites + visited entries (localStorage)
// ---------------------------------------------------------------------------
type LogEntry = { type: string; slug: string; name: string };

interface LogbookState {
  favorites: LogEntry[];
  isFav: (type: string, slug: string) => boolean;
  toggleFav: (e: LogEntry) => void;
  visited: string[];
  markVisited: (key: string) => void;
}

const LogbookCtx = createContext<LogbookState | null>(null);

export function LogbookProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<LogEntry[]>(() => load("glc.favorites", []));
  const [visited, setVisited] = useState<string[]>(() => load("glc.visited", []));

  useEffect(() => { localStorage.setItem("glc.favorites", JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem("glc.visited", JSON.stringify(visited)); }, [visited]);

  const isFav = useCallback(
    (type: string, slug: string) => favorites.some((f) => f.type === type && f.slug === slug),
    [favorites],
  );
  const toggleFav = useCallback((e: LogEntry) => {
    setFavorites((prev) =>
      prev.some((f) => f.type === e.type && f.slug === e.slug)
        ? prev.filter((f) => !(f.type === e.type && f.slug === e.slug))
        : [...prev, e],
    );
  }, []);
  const markVisited = useCallback((key: string) => {
    setVisited((prev) => (prev.includes(key) ? prev : [...prev, key]));
  }, []);

  return (
    <LogbookCtx.Provider value={{ favorites, isFav, toggleFav, visited, markVisited }}>
      {children}
    </LogbookCtx.Provider>
  );
}

export function useLogbook(): LogbookState {
  const ctx = useContext(LogbookCtx);
  if (!ctx) throw new Error("useLogbook must be used within LogbookProvider");
  return ctx;
}

// ---------------------------------------------------------------------------
// Theme (Day on the Sunny / Night on the Florian Triangle)
// ---------------------------------------------------------------------------
export function useTheme() {
  const [dark, setDark] = useState<boolean>(() => load("glc.dark", false));
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("glc.dark", JSON.stringify(dark));
  }, [dark]);
  return { dark, toggle: () => setDark((d) => !d) };
}
