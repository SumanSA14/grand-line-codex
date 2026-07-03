import { useEffect, useState } from "react";
import { useGlossary } from "../api";
import { PageHeader, Spinner, ErrorBox, CanonBadge } from "../components/ui";

const CATS = ["concept", "power", "technology", "organization", "place"];

export default function Glossary() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const { data, isLoading, error } = useGlossary({ q, category: cat });

  // jump to #anchor when arriving from cmd-K
  useEffect(() => {
    if (!isLoading && window.location.hash) {
      const el = document.getElementById(window.location.hash.slice(1));
      if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("ring-2", "ring-treasure"); }
    }
  }, [isLoading, data]);

  return (
    <div>
      <PageHeader kicker="Encyclopedia" title="Glossary"
        sub="Berry, Poneglyph, Seastone, Den Den Mushi — the terms that make the world go round." />

      <div className="panel mb-6 flex flex-wrap items-center gap-3 p-4">
        <input className="input max-w-xs" placeholder="Search terms…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => setCat("")} className={`chip border-ink/20 ${!cat ? "bg-ink text-parchment-50" : ""}`}>All</button>
          {CATS.map((c) => (
            <button key={c} onClick={() => setCat(cat === c ? "" : c)}
              className={`chip border-ink/20 capitalize ${cat === c ? "bg-marine-deep text-parchment-50" : "text-ink-soft"}`}>{c}</button>
          ))}
        </div>
      </div>

      {isLoading ? <Spinner /> : error ? <ErrorBox error={error} /> : (
        <div className="grid gap-3 sm:grid-cols-2">
          {(data?.results ?? []).map((g) => (
            <div key={g.slug} id={g.slug} className="panel p-4 transition">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg font-bold">{g.term}</h3>
                {g.term_jp && <span className="text-xs text-ink-faint">{g.term_jp}</span>}
                <span className="chip border-ink/15 capitalize text-ink-faint">{g.category}</span>
                <CanonBadge tier={g.canon_tier} />
              </div>
              <p className="mt-1 text-sm text-ink-soft dark:text-parchment-200">{g.definition}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
