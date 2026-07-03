import { useQuery } from "@tanstack/react-query";
import { useSpoiler } from "./store";
import type {
  Meta, CharacterCard, CharacterDetail, DevilFruitCard, CrewCard, BountyLeader,
  SagaWithArcs, TimelineEvent, HakiEntry, IslandCard, SwordCard, RaceCard,
  GlossaryEntry, SearchHit, CompareRow, GraphData, QuizQuestion, CoverStory, Ship,
} from "./types";

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`);
  return res.json() as Promise<T>;
}

function qs(params: Record<string, unknown>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

// Generic factory: builds a react-query hook keyed on path + params + ceiling.
function useCodex<T>(
  key: unknown[],
  path: string,
  params: Record<string, unknown> = {},
  opts: { enabled?: boolean } = {},
) {
  const { maxChapter } = useSpoiler();
  return useQuery<T>({
    queryKey: [...key, params, maxChapter],
    queryFn: () => getJSON<T>(`/api${path}${qs({ ...params, max_chapter: maxChapter })}`),
    enabled: opts.enabled ?? true,
    staleTime: 30_000,
  });
}

export const useMeta = () => useCodex<Meta>(["meta"], "/meta");

export const useCharacters = (params: Record<string, unknown>) =>
  useCodex<{ count: number; results: CharacterCard[] }>(["characters"], "/characters", params);

export const useCharacter = (slug: string) =>
  useCodex<CharacterDetail>(["character", slug], `/characters/${slug}`, {}, { enabled: !!slug });

export const useDevilFruits = (params: Record<string, unknown>) =>
  useCodex<{ count: number; results: DevilFruitCard[] }>(["devil-fruits"], "/devil-fruits", params);

export const useDevilFruit = (slug: string) =>
  useCodex<any>(["devil-fruit", slug], `/devil-fruits/${slug}`, {}, { enabled: !!slug });

export const useCrews = (params: Record<string, unknown>) =>
  useCodex<{ count: number; results: CrewCard[] }>(["crews"], "/crews", params);

export const useCrew = (slug: string) =>
  useCodex<any>(["crew", slug], `/crews/${slug}`, {}, { enabled: !!slug });

export const useBounties = (atChapter?: number) =>
  useCodex<{ at_chapter: number | null; count: number; results: BountyLeader[] }>(
    ["bounties"], "/bounties", atChapter ? { at_chapter: atChapter } : {});

export const useSagas = () =>
  useCodex<{ count: number; results: SagaWithArcs[] }>(["sagas"], "/sagas");

export const useTimeline = () =>
  useCodex<{ count: number; results: TimelineEvent[] }>(["timeline"], "/timeline");

export const useHaki = () =>
  useCodex<{ count: number; results: HakiEntry[] }>(["haki"], "/haki");

export const useIslands = () =>
  useCodex<{ count: number; results: IslandCard[] }>(["islands"], "/islands");

export const useIsland = (slug: string) =>
  useCodex<any>(["island", slug], `/islands/${slug}`, {}, { enabled: !!slug });

export const useSwords = () =>
  useCodex<{ count: number; results: SwordCard[] }>(["swords"], "/swords");

export const useRaces = () =>
  useCodex<{ count: number; results: RaceCard[] }>(["races"], "/races");

export const useGlossary = (params: Record<string, unknown>) =>
  useCodex<{ count: number; results: GlossaryEntry[] }>(["glossary"], "/glossary", params);

export const useCoverStories = () =>
  useCodex<{ count: number; results: CoverStory[] }>(["cover-stories"], "/cover-stories");

export const useShips = () =>
  useCodex<{ results: Ship[] }>(["ships"], "/ships");

export const useSearch = (q: string) =>
  useCodex<{ results: SearchHit[] }>(["search", q], "/search", { q }, { enabled: q.trim().length > 0 });

export const useCompare = (slugs: string[]) =>
  useCodex<{ results: CompareRow[] }>(["compare", slugs.join(",")], "/compare",
    { slugs: slugs.join(",") }, { enabled: slugs.length > 0 });

export const useGraph = (kind?: string) =>
  useCodex<GraphData>(["graph", kind || "all"], "/graph", kind ? { kind } : {});

export const useQuiz = (seed: number, count = 5) =>
  useCodex<{ seed: number; questions: QuizQuestion[] }>(["quiz", seed, count], "/quiz", { seed, count });

export const useFeatured = (seed: number) =>
  useCodex<{ character: CharacterCard | null; tagline: string; blurb: string }>(
    ["featured", seed], "/featured", { seed });
