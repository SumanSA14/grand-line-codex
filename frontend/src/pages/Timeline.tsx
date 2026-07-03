import { useTimeline } from "../api";
import { PageHeader, Spinner, ErrorBox, CanonBadge, SpoilerVeil } from "../components/ui";

function yearLabel(y: number): string {
  if (y === 0) return "Present (Story start)";
  if (y < 0) return `~${Math.abs(y)} years ago`;
  return `+${y} years`;
}

export default function Timeline() {
  const { data, isLoading, error } = useTimeline();
  if (isLoading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;

  return (
    <div>
      <PageHeader kicker="True History" title="Timeline of the World"
        sub="From the Void Century to the present — the dated events that shaped the Grand Line." />

      <div className="relative space-y-5 border-l-2 border-marine/40 pl-6">
        {(data?.results ?? []).map((e) => (
          <div key={e.slug} className="relative">
            <span className="absolute -left-[31px] top-1.5 h-4 w-4 rounded-full border-2 border-marine bg-parchment-50 dark:bg-florian-900" />
            <p className="font-stamp text-xs uppercase tracking-widest text-marine">{yearLabel(e.in_world_year)}</p>
            <div className="panel mt-1 p-4">
              <SpoilerVeil chapter={e.spoiler_chapter}>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-black">{e.title}</h2>
                  <CanonBadge tier={e.canon_tier} />
                  {e.island && <span className="chip border-ink/20 text-ink-faint">🏝️ {e.island.name}</span>}
                </div>
                <p className="mt-1 text-ink-soft dark:text-parchment-200">{e.description}</p>
              </SpoilerVeil>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
