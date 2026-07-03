import { useRaces } from "../api";
import { PageHeader, Spinner, ErrorBox } from "../components/ui";

export default function Races() {
  const { data, isLoading, error } = useRaces();
  if (isLoading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;

  return (
    <div>
      <PageHeader kicker="Peoples of the Sea" title="Races & Species"
        sub="Humans share the world with fish-men, giants, minks, and rarer bloodlines still." />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(data?.results ?? []).map((r) => (
          <div key={r.slug} className="panel p-4">
            <div className="flex items-center justify-between">
              <p className="font-display text-lg font-bold">{r.name}</p>
              {r.name_jp && <span className="text-xs text-ink-faint">{r.name_jp}</span>}
            </div>
            <p className="mt-1 text-sm text-ink-soft dark:text-parchment-200">{r.description}</p>
            {r.traits && <p className="mt-2 text-xs text-ink-faint"><span className="font-stamp uppercase tracking-wider">Traits:</span> {r.traits}</p>}
            <div className="mt-2 flex items-center justify-between text-xs text-ink-faint">
              {r.homeland && <span>🏝️ {r.homeland}</span>}
              <span>{r.member_count} in codex</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
