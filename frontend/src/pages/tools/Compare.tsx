import { useState } from "react";
import { useCharacters, useCompare } from "../../api";
import { berry, DF_TYPE_STYLE } from "../../lib/format";
import { PageHeader, Spinner } from "../../components/ui";

export default function Compare() {
  const [slugs, setSlugs] = useState<string[]>(["luffy", "kaido"]);
  const all = useCharacters({ sort: "name_asc" });
  const { data, isLoading } = useCompare(slugs);
  const rows = data?.results ?? [];
  const maxBounty = Math.max(...rows.map((r) => r.current_bounty), 1);
  const maxHeight = Math.max(...rows.map((r) => r.height_cm), 1);

  function add(slug: string) {
    if (slug && !slugs.includes(slug) && slugs.length < 4) setSlugs([...slugs, slug]);
  }
  function remove(slug: string) { setSlugs(slugs.filter((s) => s !== slug)); }

  return (
    <div>
      <PageHeader kicker="Versus" title="Compare Mode"
        sub="Settle the power-scaling debate. Pin up to four fighters and diff their stats." />

      <div className="panel mb-6 flex flex-wrap items-center gap-3 p-4">
        <select className="input max-w-xs" value="" onChange={(e) => add(e.target.value)} disabled={slugs.length >= 4}>
          <option value="">+ Add a character…</option>
          {(all.data?.results ?? []).filter((c) => !slugs.includes(c.slug)).map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <div className="flex flex-wrap gap-1.5">
          {slugs.map((s) => (
            <span key={s} className="chip border-marine/40 bg-marine/5 text-marine-deep">
              {rows.find((r) => r.slug === s)?.name ?? s}
              <button className="ml-1 text-pirate" onClick={() => remove(s)}>✕</button>
            </span>
          ))}
        </div>
        {slugs.length >= 4 && <span className="text-xs text-ink-faint">Max 4 fighters.</span>}
      </div>

      {isLoading ? <Spinner /> : rows.length === 0 ? (
        <p className="text-ink-faint italic">Add a character to begin.</p>
      ) : (
        <div className="overflow-x-auto">
          <div className="grid gap-3" style={{ gridTemplateColumns: `160px repeat(${rows.length}, minmax(150px, 1fr))` }}>
            {/* header row */}
            <div />
            {rows.map((r) => (
              <div key={r.slug} className="panel p-3 text-center">
                <p className="font-display text-lg font-bold leading-tight">{r.name}</p>
                <p className="text-xs italic text-ink-faint">{r.epithet}</p>
              </div>
            ))}

            <Label>Bounty</Label>
            {rows.map((r) => (
              <Cell key={r.slug}>
                <p className="font-stamp font-bold text-pirate">{berry(r.current_bounty)}</p>
                <Bar pct={(r.current_bounty / maxBounty) * 100} />
              </Cell>
            ))}

            <Label>Devil Fruit</Label>
            {rows.map((r) => (
              <Cell key={r.slug}>
                {r.devil_fruit ? <>
                  <p className="text-sm">{r.devil_fruit.name}</p>
                  {r.devil_fruit_type && <span className={`chip ${DF_TYPE_STYLE[r.devil_fruit_type] || ""}`}>{r.devil_fruit_type}</span>}
                </> : <span className="text-ink-faint">None</span>}
              </Cell>
            ))}

            <Label>Haki types</Label>
            {rows.map((r) => (
              <Cell key={r.slug}>
                <p className="font-display text-2xl font-black text-treasure">{r.haki_count}</p>
                <p className="text-xs text-ink-faint">{r.haki_types.join(", ") || "—"}</p>
              </Cell>
            ))}

            <Label>Height</Label>
            {rows.map((r) => (
              <Cell key={r.slug}>
                <p className="text-sm">{r.height_cm ? `${r.height_cm} cm` : "—"}</p>
                <Bar pct={(r.height_cm / maxHeight) * 100} color="from-marine to-marine-bright" />
              </Cell>
            ))}

            <Label>Age</Label>
            {rows.map((r) => <Cell key={r.slug}><p className="text-sm">{r.age || "—"}</p></Cell>)}

            <Label>Status</Label>
            {rows.map((r) => <Cell key={r.slug}><p className="text-sm capitalize">{r.status}</p></Cell>)}

            <Label>Crew</Label>
            {rows.map((r) => <Cell key={r.slug}><p className="text-sm">{r.crew?.name ?? "—"}</p></Cell>)}

            <Label>First appearance</Label>
            {rows.map((r) => <Cell key={r.slug}><p className="text-sm">Ch. {r.first_appearance_chapter || "—"}</p></Cell>)}
          </div>
        </div>
      )}
    </div>
  );
}

const Label = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center font-stamp uppercase tracking-wider text-xs text-ink-faint">{children}</div>
);
const Cell = ({ children }: { children: React.ReactNode }) => (
  <div className="panel-flat p-2 text-center">{children}</div>
);
const Bar = ({ pct, color = "from-treasure to-pirate" }: { pct: number; color?: string }) => (
  <div className="mt-1 h-1.5 w-full overflow-hidden rounded bg-parchment-200 dark:bg-florian-700">
    <div className={`h-full rounded bg-gradient-to-r ${color}`} style={{ width: `${pct}%` }} />
  </div>
);
