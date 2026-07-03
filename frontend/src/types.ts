// Shared API response types for the Grand Line Codex.

export type Ref = { slug: string; name: string };
export type CanonTier = "confirmed" | "sbs" | "databook" | "implied" | "fan";

export interface Meta {
  name: string;
  counts: Record<string, number>;
  latest_chapter: number;
  latest_episode: number;
}

export interface CharacterCard {
  slug: string;
  name: string;
  epithet: string;
  status: string;
  image_url: string;
  current_bounty: number;
  crew: Ref | null;
  race: Ref | null;
  devil_fruit: Ref | null;
  devil_fruit_type: string | null;
  canon_tier: CanonTier;
  spoiler_chapter: number;
}

export interface BountyRow {
  amount: number;
  effective_chapter: number;
  note: string;
  is_current: boolean;
  is_frozen: boolean;
}

export interface HakiRef {
  slug: string;
  name: string;
  type: string;
  is_advanced: boolean;
  proficiency: string;
}

export interface CharacterDetail {
  slug: string;
  name: string;
  name_jp: string;
  epithet: string;
  aliases: string;
  status: string;
  age: string;
  height_cm: number;
  birthday: string;
  blood_type: string;
  gender: string;
  occupation: string;
  favorite_food: string;
  dream: string;
  first_appearance_chapter: number;
  first_appearance_episode: number;
  description: string;
  image_url: string;
  wiki_url: string;
  canon_tier: CanonTier;
  current_bounty: number;
  crew: Ref | null;
  race: Ref | null;
  origin_island: Ref | null;
  devil_fruit: {
    slug: string;
    name: string;
    english_name: string;
    type: string;
    subtype: string;
    description: string;
    is_awakened_known: boolean;
  } | null;
  bounties: BountyRow[];
  haki: HakiRef[];
  swords: { slug: string; name: string; grade: string; is_cursed: boolean }[];
  attacks: { slug: string; name: string; style: string; description: string }[];
  relationships: { other: Ref; kind: string; label: string; direction: string }[];
}

export interface DevilFruitCard {
  slug: string;
  name: string;
  english_name: string;
  type: string;
  subtype: string;
  is_awakened_known: boolean;
  user: Ref | null;
  canon_tier: CanonTier;
}

export interface CrewCard {
  slug: string;
  name: string;
  org_type: string;
  captain_name: string;
  status: string;
  total_bounty: number;
  member_count: number;
  description: string;
  canon_tier: CanonTier;
}

export interface BountyLeader {
  slug: string;
  name: string;
  epithet: string;
  amount: number;
  note: string;
  is_frozen: boolean;
  crew: Ref | null;
  rank: number;
}

export interface SagaWithArcs {
  slug: string;
  name: string;
  order_index: number;
  start_chapter: number;
  end_chapter: number;
  arcs: {
    slug: string;
    name: string;
    start_chapter: number;
    end_chapter: number;
    start_episode: number;
    end_episode: number;
    island: Ref | null;
    spoiler_chapter: number;
  }[];
}

export interface TimelineEvent {
  slug: string;
  title: string;
  description: string;
  in_world_year: number;
  canon_tier: CanonTier;
  island: Ref | null;
  spoiler_chapter: number;
}

export interface HakiEntry {
  slug: string;
  name: string;
  name_jp: string;
  type: string;
  is_advanced: boolean;
  description: string;
  users: (Ref & { proficiency: string })[];
  spoiler_chapter: number;
}

export interface IslandCard {
  slug: string;
  name: string;
  region: string;
  sea: string;
  map_x: number;
  map_y: number;
  climate_or_type: string;
  description: string;
  spoiler_chapter: number;
}

export interface SwordCard {
  slug: string;
  name: string;
  name_jp: string;
  grade: string;
  is_cursed: boolean;
  description: string;
  owner: Ref | null;
}

export interface RaceCard {
  slug: string;
  name: string;
  name_jp: string;
  description: string;
  traits: string;
  homeland: string;
  member_count: number;
}

export interface GlossaryEntry {
  slug: string;
  term: string;
  term_jp: string;
  category: string;
  definition: string;
  canon_tier: CanonTier;
}

export interface SearchHit {
  type: string;
  slug: string;
  name: string;
  sub: string;
}

export interface CompareRow {
  slug: string;
  name: string;
  epithet: string;
  current_bounty: number;
  height_cm: number;
  age: string;
  status: string;
  first_appearance_chapter: number;
  crew: Ref | null;
  devil_fruit: Ref | null;
  devil_fruit_type: string | null;
  haki_types: string[];
  haki_count: number;
}

export interface GraphData {
  nodes: { slug: string; name: string; crew: string; bounty: number }[];
  edges: { source: string; target: string; kind: string; label: string }[];
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: string;
  explain: string;
}

export interface Ship {
  slug: string;
  name: string;
  crew: string;
  blurb: string;
  image_url: string;
}

export interface CoverStory {
  slug: string;
  title: string;
  featured: string;
  chapter_span: string;
  summary: string;
  significance: string;
  canon_tier: CanonTier;
  spoiler_chapter: number;
}
