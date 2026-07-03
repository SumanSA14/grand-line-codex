import { useState } from "react";
import { Link } from "react-router-dom";
import { useDevilFruits } from "../api";
import { DF_TYPE_STYLE } from "../lib/format";
import { PageHeader, Spinner, ErrorBox, EmptyState, CanonBadge, FavButton } from "../components/ui";

const TYPES = ["Paramecia", "Zoan", "Logia"];

export default function DevilFruits() {
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [awakened, setAwakened] = useState(false);
  const { data, isLoading, error } = useDevilFruits({ q, type, awakened: awakened || undefined });

  return (
    <div>
      <PageHeader kicker="Cursed Fruits" title="Devil Fruit Database"
        sub="Eat one and the sea rejects you forever. Filter by the three types and awakening status."
        right={<span className="font-stamp text-sm text-ink-faint">{data?.count ?? "—"} fruits</span>} />

      <div className="panel mb-6 flex flex-wrap items-center gap-3 p-4">
        <input className="input max-w-xs" placeholder="Search fruit…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex gap-1.5">
          <button onClick={() => setType("")} className={`chip border-ink/20 ${!type ? "bg-ink text-parchment-50" : ""}`}>All</button>
          {TYPES.map((t) => (
            <button key={t} onClick={() => setType(type === t ? "" : t)}
              className={`chip ${type === t ? DF_TYPE_STYLE[t] : "border-ink/20 text-ink-soft"}`}>{t}</button>
          ))}
        </div>
        <label className="ml-auto flex items-center gap-2 text-sm">
          <input type="checkbox" checked={awakened} onChange={(e) => setAwakened(e.target.checked)} className="accent-treasure" />
          Awakening shown
        </label>
      </div>

      {isLoading ? <Spinner /> : error ? <ErrorBox error={error} /> :
        !data?.results.length ? <EmptyState>No fruits match.</EmptyState> : (
          <div className="stagger grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.results.map((d) => (
              <Link key={d.slug} to={`/devil-fruits/${d.slug}`} className="panel lift relative flex flex-col gap-1 p-4">
                <div className="absolute right-2 top-2"><FavButton type="devil-fruit" slug={d.slug} name={d.name} /></div>
                <div className="flex items-center gap-2">
                  <span className="text-3xl">🍥</span>
                  <div>
                    <p className="font-display text-lg font-bold leading-tight">{d.name}</p>
                    {d.english_name && <p className="text-xs text-ink-faint">{d.english_name}</p>}
                  </div>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className={`chip ${DF_TYPE_STYLE[d.type] || ""}`}>{d.subtype || d.type}</span>
                  {d.is_awakened_known && <span className="chip border-treasure/50 bg-treasure/10 text-treasure">⚡ Awakened</span>}
                  <CanonBadge tier={d.canon_tier} />
                </div>
                {d.user && <p className="mt-auto pt-1 text-sm text-ink-soft dark:text-parchment-200">User: <span className="font-display">{d.user.name}</span></p>}
              </Link>
            ))}
          </div>
        )}
    </div>
  );
}
