import { Link } from "react-router-dom";
import type { CharacterCard as CC } from "../types";
import { berryShort, statusDot, DF_TYPE_STYLE } from "../lib/format";
import { FavButton, SpoilerVeil } from "./ui";
import { CharacterImage } from "./CharacterImage";

export function CharacterCard({ c }: { c: CC }) {
  return (
    <Link
      to={`/characters/${c.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border bg-florian-800 shadow-card transition duration-300 hover:-translate-y-1.5 hover:shadow-lift"
      style={{ borderColor: "rgba(20,22,28,0.10)" }}
    >
      <div className="absolute right-2 top-2 z-10 rounded-full bg-ink/40 px-1 backdrop-blur">
        <FavButton type="character" slug={c.slug} name={c.name} />
      </div>

      {/* photo */}
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
          <CharacterImage src={c.image_url} name={c.name} monoSize="text-5xl" />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        <span className={`absolute left-3 top-3 h-2.5 w-2.5 rounded-full ring-2 ring-white/70 ${statusDot(c.status)}`} title={c.status} />

        <div className="absolute inset-x-0 bottom-0 p-3">
          <p className="font-display text-base font-extrabold leading-tight text-white line-clamp-1">{c.name}</p>
          {c.epithet && <p className="text-xs italic text-parchment-200/90 line-clamp-1">"{c.epithet}"</p>}
        </div>
      </div>

      {/* meta */}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-1">
          {c.devil_fruit_type && (
            <span className={`chip ${DF_TYPE_STYLE[c.devil_fruit_type] || ""}`}>{c.devil_fruit_type}</span>
          )}
          {!c.devil_fruit_type && c.crew && (
            <span className="chip border-ink/10 text-ink-faint dark:text-parchment-200">{c.crew.name}</span>
          )}
        </div>
        <span className="nums shrink-0 font-poster text-sm text-pirate">
          <SpoilerVeil chapter={c.spoiler_chapter}>{c.current_bounty ? berryShort(c.current_bounty) : "—"}</SpoilerVeil>
        </span>
      </div>
    </Link>
  );
}
