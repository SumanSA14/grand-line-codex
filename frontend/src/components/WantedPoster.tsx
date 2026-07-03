import { berry } from "../lib/format";
import { CharacterImage } from "./CharacterImage";

/**
 * A modern take on the iconic "WANTED — DEAD OR ALIVE" poster, now featuring the
 * character's photo (hot-linked, with a monogram fallback for the Poster Studio).
 */
export function WantedPoster({
  name,
  epithet,
  bounty,
  imageUrl,
  size = "md",
  factionLabel = "MARINE",
}: {
  name: string;
  epithet?: string;
  bounty: number;
  imageUrl?: string | null;
  size?: "sm" | "md" | "lg";
  factionLabel?: string;
}) {
  const scale = size === "lg" ? "max-w-[300px]" : size === "sm" ? "max-w-[160px]" : "max-w-[220px]";
  return (
    <div className={`w-full ${scale} select-none`}>
      <div className="overflow-hidden rounded-2xl border-2 border-ink bg-ink shadow-lift">
        <div className="wanted-banner py-1.5 text-2xl">WANTED</div>

        <div className="relative aspect-[4/5] w-full overflow-hidden bg-florian-700">
          <CharacterImage src={imageUrl} name={name} monoSize="text-6xl" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/85 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 px-3 pb-2 text-center">
            <p className="font-poster text-lg leading-none tracking-wide text-parchment-50 line-clamp-1">{name}</p>
            {epithet && <p className="text-[11px] italic leading-tight text-parchment-200/90 line-clamp-1">"{epithet}"</p>}
          </div>
        </div>

        <div className="bg-parchment-50 px-3 py-2 text-center dark:bg-florian-800">
          <p className="font-stamp text-[10px] font-bold uppercase tracking-[0.3em] text-ink-faint">Dead or Alive</p>
          <p className="nums font-poster text-2xl leading-none text-pirate">{bounty ? berry(bounty) : "???"}</p>
          <p className="mt-0.5 font-stamp text-[9px] uppercase tracking-[0.35em] text-ink-faint">{factionLabel} ⚓</p>
        </div>
      </div>
    </div>
  );
}
