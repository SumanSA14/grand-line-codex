import { useState } from "react";
import { Link } from "react-router-dom";
import { useCrews } from "../api";
import { ORG_LABEL, berryShort } from "../lib/format";
import { PageHeader, Spinner, ErrorBox, EmptyState, CanonBadge } from "../components/ui";

const ORG_TYPES = ["pirate_crew", "marines", "government", "revolutionary", "cipher_pol", "grouping"];

const ORG_ICON: Record<string, string> = {
  pirate_crew: "🏴‍☠️", marines: "⚓", government: "🏛️",
  revolutionary: "🔥", cipher_pol: "🕵️", grouping: "👥", other: "•",
};

export default function Crews() {
  const [org, setOrg] = useState("");
  const { data, isLoading, error } = useCrews({ org_type: org });

  return (
    <div>
      <PageHeader kicker="Affiliations" title="Crews & Organizations"
        sub="From the Straw Hats to the World Government — every flag flying on the Grand Line."
        right={<span className="font-stamp text-sm text-ink-faint">{data?.count ?? "—"}</span>} />

      <div className="mb-6 flex flex-wrap gap-1.5">
        <button onClick={() => setOrg("")} className={`chip border-ink/20 ${!org ? "bg-ink text-parchment-50" : ""}`}>All</button>
        {ORG_TYPES.map((t) => (
          <button key={t} onClick={() => setOrg(org === t ? "" : t)}
            className={`chip border-ink/20 ${org === t ? "bg-marine-deep text-parchment-50" : "text-ink-soft"}`}>
            {ORG_ICON[t]} {ORG_LABEL[t]}
          </button>
        ))}
      </div>

      {isLoading ? <Spinner /> : error ? <ErrorBox error={error} /> :
        !data?.results.length ? <EmptyState>No crews here.</EmptyState> : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.results.map((c) => (
              <Link key={c.slug} to={`/crews/${c.slug}`} className="panel flex flex-col gap-1 p-4 transition hover:-translate-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{ORG_ICON[c.org_type] || "•"}</span>
                  <CanonBadge tier={c.canon_tier} />
                </div>
                <p className="font-display text-lg font-bold leading-tight">{c.name}</p>
                <p className="text-xs text-ink-faint">{ORG_LABEL[c.org_type]} · {c.status}</p>
                {c.captain_name && c.captain_name !== "—" && <p className="text-sm text-ink-soft dark:text-parchment-200">Led by {c.captain_name}</p>}
                <p className="mt-2 line-clamp-2 text-sm text-ink-soft dark:text-parchment-200">{c.description}</p>
                <div className="mt-auto flex items-center justify-between pt-2 text-xs text-ink-faint">
                  <span>{c.member_count} member{c.member_count === 1 ? "" : "s"} in codex</span>
                  {c.total_bounty > 0 && <span className="font-stamp text-pirate">{berryShort(c.total_bounty)}</span>}
                </div>
              </Link>
            ))}
          </div>
        )}
    </div>
  );
}
