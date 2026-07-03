import { useState } from "react";
import { useCharacters, useCrews, useRaces, useHaki } from "../api";
import { CharacterCard } from "../components/CharacterCard";
import { PageHeader, Spinner, ErrorBox, EmptyState } from "../components/ui";

const DF_TYPES = ["Paramecia", "Zoan", "Logia"];
const STATUSES = ["alive", "deceased", "unknown"];
const SORTS = [
  { v: "bounty_desc", l: "Bounty ↓" },
  { v: "bounty_asc", l: "Bounty ↑" },
  { v: "name_asc", l: "Name A–Z" },
  { v: "height_desc", l: "Tallest" },
  { v: "debut_asc", l: "First appearance" },
];

export default function Characters() {
  const [q, setQ] = useState("");
  const [crew, setCrew] = useState("");
  const [race, setRace] = useState("");
  const [dfType, setDfType] = useState("");
  const [status, setStatus] = useState("");
  const [haki, setHaki] = useState("");
  const [sort, setSort] = useState("bounty_desc");

  const crews = useCrews({});
  const races = useRaces();
  const hakiList = useHaki();
  const { data, isLoading, error } = useCharacters({
    q, crew, race, df_type: dfType, status, haki, sort,
  });

  const reset = () => { setQ(""); setCrew(""); setRace(""); setDfType(""); setStatus(""); setHaki(""); setSort("bounty_desc"); };
  const activeFilters = [crew, race, dfType, status, haki].filter(Boolean).length + (q ? 1 : 0);

  return (
    <div>
      <PageHeader
        kicker="Wanted Registry"
        title="Characters"
        sub="Every notable pirate, Marine, and revolutionary — filter the seas to find your nakama."
        right={<span className="font-stamp text-sm text-ink-faint">{data?.count ?? "—"} results</span>}
      />

      {/* faceted search */}
      <div className="panel mb-6 grid gap-3 p-4 md:grid-cols-2 lg:grid-cols-4">
        <input className="input lg:col-span-2" placeholder="Search name or epithet…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
          {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
        </select>
        <button onClick={reset} className="btn" disabled={!activeFilters && sort === "bounty_desc"}>
          Clear {activeFilters ? `(${activeFilters})` : ""}
        </button>

        <select className="input" value={crew} onChange={(e) => setCrew(e.target.value)}>
          <option value="">Any crew / org</option>
          {(crews.data?.results ?? []).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <select className="input" value={dfType} onChange={(e) => setDfType(e.target.value)}>
          <option value="">Any Devil Fruit type</option>
          {DF_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="input" value={haki} onChange={(e) => setHaki(e.target.value)}>
          <option value="">Any Haki</option>
          {(hakiList.data?.results ?? []).filter((h) => !h.is_advanced).map((h) => <option key={h.slug} value={h.slug}>{h.name}</option>)}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <select className="input" value={race} onChange={(e) => setRace(e.target.value)}>
            <option value="">Any race</option>
            {(races.data?.results ?? []).map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
          </select>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Any status</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {isLoading ? <Spinner /> : error ? <ErrorBox error={error} /> :
        !data?.results.length ? <EmptyState>No characters match your filters.</EmptyState> : (
          <div className="stagger grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {data.results.map((c) => <CharacterCard key={c.slug} c={c} />)}
          </div>
        )}
    </div>
  );
}
