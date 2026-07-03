import { useState } from "react";
import { Link } from "react-router-dom";
import { useCharacters, useCrews } from "../api";
import { berry, DF_TYPE_STYLE, statusDot } from "../lib/format";
import { PageHeader, Spinner, ErrorBox, EmptyState } from "../components/ui";
import { CharacterImage } from "../components/CharacterImage";
import type { CharacterCard } from "../types";

const TYPES = ["Paramecia", "Zoan", "Logia"];

export default function Gallery() {
  const [q, setQ] = useState("");
  const [crew, setCrew] = useState("");
  const [dfType, setDfType] = useState("");
  const [active, setActive] = useState<CharacterCard | null>(null);

  const crews = useCrews({});
  const { data, isLoading, error } = useCharacters({ q, crew, df_type: dfType, sort: "bounty_desc" });
  const results = data?.results ?? [];

  return (
    <div>
      <PageHeader kicker="The faces of the sea" title="Gallery"
        sub="Every charted pirate, Marine and revolutionary — a wall of wanted faces."
        right={<span className="font-stamp text-sm text-ink-faint">{results.length} faces</span>} />

      <div className="panel mb-6 flex flex-wrap items-center gap-3 p-4">
        <input className="input max-w-xs" placeholder="Search a face…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input max-w-[200px]" value={crew} onChange={(e) => setCrew(e.target.value)}>
          <option value="">Any crew / org</option>
          {(crews.data?.results ?? []).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <div className="flex gap-1.5">
          <button onClick={() => setDfType("")} className={`chip border-ink/15 ${!dfType ? "bg-ink text-parchment-50" : ""}`}>All</button>
          {TYPES.map((t) => (
            <button key={t} onClick={() => setDfType(dfType === t ? "" : t)}
              className={`chip ${dfType === t ? DF_TYPE_STYLE[t] : "border-ink/15 text-ink-soft"}`}>{t}</button>
          ))}
        </div>
      </div>

      {isLoading ? <Spinner /> : error ? <ErrorBox error={error} /> :
        !results.length ? <EmptyState>No faces match.</EmptyState> : (
          <div className="stagger grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
            {results.map((c) => (
              <button key={c.slug} onClick={() => setActive(c)}
                className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-florian-800 ring-1 ring-ink/10 transition hover:z-10 hover:ring-2 hover:ring-pirate">
                <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-110">
                  <CharacterImage src={c.image_url} name={c.name} monoSize="text-3xl" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent opacity-90" />
                <span className="absolute inset-x-0 bottom-0 p-1.5 text-center font-display text-[11px] font-bold leading-tight text-white opacity-0 transition group-hover:opacity-100 line-clamp-2">
                  {c.name}
                </span>
              </button>
            ))}
          </div>
        )}

      {/* lightbox */}
      {active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm" onClick={() => setActive(null)}>
          <div className="flex w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-florian-800 shadow-lift sm:flex-row" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-[3/4] w-full sm:w-1/2">
              <CharacterImage src={active.image_url} name={active.name} monoSize="text-6xl" />
            </div>
            <div className="flex flex-1 flex-col gap-2 p-6 text-parchment-100">
              <button className="self-end text-2xl leading-none text-parchment-200/70 hover:text-white" onClick={() => setActive(null)}>×</button>
              <span className="inline-flex items-center gap-1.5 text-sm">
                <span className={`h-2.5 w-2.5 rounded-full ${statusDot(active.status)}`} /> {active.status}
              </span>
              <h2 className="font-display text-3xl font-extrabold text-white">{active.name}</h2>
              {active.epithet && <p className="-mt-1 text-lg italic text-treasure-light">"{active.epithet}"</p>}
              <div className="mt-1 flex flex-wrap gap-1.5">
                {active.devil_fruit_type && <span className={`chip ${DF_TYPE_STYLE[active.devil_fruit_type]}`}>{active.devil_fruit_type}</span>}
                {active.crew && <span className="chip border-white/15 text-parchment-200">{active.crew.name}</span>}
              </div>
              <p className="nums mt-2 font-poster text-3xl text-pirate">{active.current_bounty ? berry(active.current_bounty) : "Unknown"}</p>
              <Link to={`/characters/${active.slug}`} className="btn btn-primary mt-auto w-full">Open full profile ▸</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
