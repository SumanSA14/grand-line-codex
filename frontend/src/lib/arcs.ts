// Arc / saga encyclopedia — rich, spoiler-conscious blurbs for the Straw Hats'
// journey. Keyed by a canonical saga; resolveArc() maps the many free-text arc
// labels (from island lore) AND the /sagas endpoint names onto one entry.

export interface ArcInfo {
  key: string;
  name: string;   // display saga name
  emoji: string;
  tag: string;    // one-line theme
  blurb: string;  // 2–3 sentence explanation of the arc
  accent: string; // accent colour (hex)
}

export const ARCS: ArcInfo[] = [
  {
    key: "east-blue",
    name: "East Blue Saga",
    emoji: "🌅",
    tag: "Where the dream sets sail",
    accent: "#4aa3d6",
    blurb:
      "In the weakest of the four seas, a rubber boy gathers his first nakama — a swordsman, a navigator, a sniper and a cook — and turns a crew of dreamers into a flag worth fearing. Each island poses the same question: who is worth sailing with? By the end the little crew has earned its first real bounty and pointed its bow straight at the Grand Line.",
  },
  {
    key: "alabasta",
    name: "Alabasta Saga",
    emoji: "🏜️",
    tag: "A desert kingdom on the brink",
    accent: "#e0a52a",
    blurb:
      "Entering the Grand Line, the crew is swept into a civil war quietly engineered from the shadows by a Warlord of the Sea. From Whisky Peak and Little Garden to snow-capped Drum Island and the sands of Alabasta, the Straw Hats race to stop a rebellion and save a princess's country — gaining a doctor, a royal ally and their first taste of how deep the world's corruption runs.",
  },
  {
    key: "skypiea",
    name: "Skypiea Saga",
    emoji: "☁️",
    tag: "An island in the sky",
    accent: "#7cc6e8",
    blurb:
      "Following a legend off the map, the crew rides a knock-up stream into the clouds to a heavenly island ruled by a self-styled god. Amid ordeals, golden ruins and a 400-year-old promise, it becomes a story about history left behind — and a bell rung so it will finally be heard.",
  },
  {
    key: "water-7",
    name: "Water 7 & Enies Lobby Saga",
    emoji: "🚂",
    tag: "The cost of nakama",
    accent: "#2fa4b8",
    blurb:
      "In the city of water and shipwrights, betrayal, a government kidnapping and a broken ship push the crew to its breaking point. The Straw Hats declare war on the World Government itself at the judicial island of Enies Lobby — burning a flag into the sky to prove no one takes their friends. It costs them their first ship, and earns them their most feared bounties yet.",
  },
  {
    key: "thriller-bark",
    name: "Thriller Bark Saga",
    emoji: "👻",
    tag: "A ghost ship in the fog",
    accent: "#9a7ad0",
    blurb:
      "Trapped in the eerie Florian Triangle aboard an island-sized ghost ship, the crew battles stolen shadows, zombies and a Warlord who steals the strength of others. It's a haunted-house adventure that ends with a musician-skeleton finally keeping a fifty-year promise and joining the crew.",
  },
  {
    key: "summit-war",
    name: "Summit War Saga",
    emoji: "⚔️",
    tag: "The world splits in two",
    accent: "#d1533f",
    blurb:
      "Scattered across the Sabaody Archipelago, the crew is torn apart and the world tilts toward war. Through the women's island of Amazon Lily and the great underwater prison of Impel Down, everything converges on the Marine headquarters of Marineford for a war that reshapes the age of pirates. The crew learns, painfully, that they were not yet strong enough — and vanishes to grow.",
  },
  {
    key: "fish-man-island",
    name: "Fish-Man Island Saga",
    emoji: "🐟",
    tag: "10,000 metres down",
    accent: "#3fb0c9",
    blurb:
      "Reunited and stronger after two years, the crew dives to the sunlit kingdom beneath the sea on the way to the New World. Under Ryugu Palace they confront a legacy of hatred between humans and fish-men — and a prophecy about the one destined to change everything.",
  },
  {
    key: "dressrosa",
    name: "Dressrosa Saga",
    emoji: "🎭",
    tag: "Toys, kings and a Warlord's throne",
    accent: "#e05a7a",
    blurb:
      "From the frozen-and-burning wasteland of Punk Hazard to the colourful kingdom of Dressrosa, the crew tugs a thread that unravels an entire hidden empire. Behind the smiling toys sits a puppet-master Warlord — and toppling him lights a fuse that pulls half the world's rebels into an alliance against an Emperor.",
  },
  {
    key: "whole-cake",
    name: "Whole Cake Island Saga",
    emoji: "🍰",
    tag: "A tea party with an Emperor",
    accent: "#cf6396",
    blurb:
      "Across the elephant-borne land of Zou and into the candy-coated territory of an Emperor of the Sea, the crew stages a daring rescue at the deadliest tea party in the world. It's a heist-and-escape against overwhelming odds — and a reunion that reminds everyone what the Straw Hats will risk for one of their own.",
  },
  {
    key: "wano",
    name: "Wano Country Saga",
    emoji: "🌸",
    tag: "The land of samurai",
    accent: "#c0392b",
    blurb:
      "In an isolated land of samurai, blossoms and shame, the crew joins a generations-old plot to free Wano from a tyrant and the Emperor backing him. The Onigashima raid gathers a sprawling alliance of samurai, minks and rival pirates for the largest battle of the voyage so far — and marks a turning point for the whole world.",
  },
  {
    key: "final",
    name: "The Final Saga",
    emoji: "🏴‍☠️",
    tag: "Toward Laugh Tale",
    accent: "#ffd166",
    blurb:
      "The map runs out of edges. From the future-island of Egghead and the giants' home of Elbaf, the world's buried history surfaces at last, and every flag turns toward the final island where the King of the Pirates left everything behind. This is the last stretch of the greatest treasure hunt ever told.",
  },
];

const BY_KEY: Record<string, ArcInfo> = Object.fromEntries(ARCS.map((a) => [a.key, a]));

// Map any free-text arc/saga label onto a canonical saga via keyword match.
export function resolveArc(text?: string | null): ArcInfo | null {
  if (!text) return null;
  const s = text.toLowerCase();
  if (/east blue/.test(s)) return BY_KEY["east-blue"];
  if (/alabasta|drum|whisky|little garden|reverse mountain/.test(s)) return BY_KEY["alabasta"];
  if (/skypiea|sky island|jaya|sky\b/.test(s)) return BY_KEY["skypiea"];
  if (/water 7|water-7|enies/.test(s)) return BY_KEY["water-7"];
  if (/thriller|florian/.test(s)) return BY_KEY["thriller-bark"];
  if (/summit war|marineford|impel|sabaody|amazon|post-war|paramount/.test(s)) return BY_KEY["summit-war"];
  if (/fish-?man|fishman|merfolk|ryugu/.test(s)) return BY_KEY["fish-man-island"];
  if (/dressrosa|punk hazard|four emperors|yonko/.test(s)) return BY_KEY["dressrosa"];
  if (/whole cake|totto|zou|big mom/.test(s)) return BY_KEY["whole-cake"];
  if (/wano|onigashima|samurai/.test(s)) return BY_KEY["wano"];
  if (/final|egghead|elbaf|laugh tale|reverie|levely|god valley|roger/.test(s)) return BY_KEY["final"];
  return null;
}
