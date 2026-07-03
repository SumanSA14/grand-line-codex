// Per-vessel 3D look-up. Colours mirror the 2D AnimatedShip palette so the
// fleet feels consistent across the selector thumbnails and the 3D voyage.

export type ShipKind = "ship" | "sub" | "skiff";
export type Figurehead = "ram" | "lion" | "whale" | "default";

export interface Ship3DConfig {
  hull: string; // main hull planking
  hullDark: string; // keel / trim shadow
  deck: string; // wooden deck
  sail: string; // canvas
  accent: string; // stripe / flag / figurehead
  masts: number; // number of masts (galleons)
  kind: ShipKind;
  figurehead: Figurehead;
  emblem: string; // Jolly Roger / crest emoji drawn on the flag & sail
}

const SHIPS: Record<string, Ship3DConfig> = {
  "thousand-sunny": { hull: "#c07a32", hullDark: "#6f4314", deck: "#dcae63", sail: "#f7eccb", accent: "#e0a52a", masts: 3, kind: "ship", figurehead: "lion", emblem: "strawhat" },
  "going-merry": { hull: "#d8c592", hullDark: "#8d7546", deck: "#ead9b3", sail: "#fcf8ee", accent: "#c0502f", masts: 2, kind: "ship", figurehead: "ram", emblem: "strawhat" },
  "oro-jackson": { hull: "#7a5230", hullDark: "#36210f", deck: "#9c7748", sail: "#efe6d0", accent: "#c79a3a", masts: 3, kind: "ship", figurehead: "default", emblem: "☠️" },
  "moby-dick": { hull: "#356a92", hullDark: "#133348", deck: "#6e93b1", sail: "#eef4ff", accent: "#dfe9f5", masts: 3, kind: "ship", figurehead: "whale", emblem: "☠️" },
  "red-force": { hull: "#9c3022", hullDark: "#531811", deck: "#b85a48", sail: "#ecdcb6", accent: "#e23b2e", masts: 3, kind: "ship", figurehead: "default", emblem: "☠️" },
  "polar-tang": { hull: "#e6ad2e", hullDark: "#9c6f17", deck: "#e6ad2e", sail: "#1d2230", accent: "#16202e", masts: 0, kind: "sub", figurehead: "default", emblem: "🙂" },
  "queen-mama-chanter": { hull: "#cf6396", hullDark: "#8d345c", deck: "#e08bb4", sail: "#ffe5f0", accent: "#e23b2e", masts: 3, kind: "ship", figurehead: "default", emblem: "👑" },
  "striker": { hull: "#6a4326", hullDark: "#37230f", deck: "#7a4f2c", sail: "#ff7a3d", accent: "#ff5a1f", masts: 1, kind: "skiff", figurehead: "default", emblem: "🔥" },
  "baratie": { hull: "#cf6a3a", hullDark: "#7f3c1f", deck: "#e0925f", sail: "#f3dca2", accent: "#e0a52a", masts: 2, kind: "ship", figurehead: "whale", emblem: "🍴" },
  "sexy-foxy": { hull: "#8455a6", hullDark: "#4c2e66", deck: "#a07cc0", sail: "#dec6ec", accent: "#e0a52a", masts: 3, kind: "ship", figurehead: "default", emblem: "🦊" },
};

const DEFAULT: Ship3DConfig = { hull: "#946233", hullDark: "#553311", deck: "#b3854f", sail: "#f2e8ce", accent: "#e0a52a", masts: 3, kind: "ship", figurehead: "default", emblem: "☠️" };

export function getShip3D(slug: string): Ship3DConfig {
  return SHIPS[slug] ?? DEFAULT;
}
