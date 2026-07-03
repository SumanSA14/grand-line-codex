import { useState } from "react";
import { Link } from "react-router-dom";
import { useBounties } from "../api";
import { LATEST } from "../store";
import { berry } from "../lib/format";
import { PageHeader, Spinner, ErrorBox } from "../components/ui";

const MARKS = [96, 435, 597, 801, 903, 1057];

export default function Bounties() {
  const [scrub, setScrub] = useState(false);
  const [atChapter, setAtChapter] = useState(LATEST);
  const { data, isLoading, error } = useBounties(scrub ? atChapter : undefined);
  const rows = data?.results ?? [];
  const max = rows.length ? rows[0].amount : 1;

  return (
    <div>
      <PageHeader kicker="Most Wanted" title="Bounty Leaderboard"
        sub="The World Government's threat ranking. Drag the timeline to watch bounties rise across the voyage." />

      <div className="panel mb-6 p-4">
        <label className="flex items-center gap-3">
          <input type="checkbox" checked={scrub} onChange={(e) => setScrub(e.target.checked)} className="accent-marine-deep" />
          <span className="font-display text-lg">⏳ Timeline scrubber</span>
          {scrub && <span className="ml-auto font-display text-xl font-bold text-marine-deep dark:text-marine-bright">as of Ch. {atChapter}</span>}
        </label>
        {scrub && (
          <>
            <input type="range" min={1} max={LATEST} value={atChapter}
              onChange={(e) => setAtChapter(Number(e.target.value))}
              className="mt-3 w-full accent-marine-deep" />
            <div className="mt-1 flex flex-wrap gap-1.5">
              {MARKS.map((m) => (
                <button key={m} onClick={() => setAtChapter(m)} className="chip border-ink/20 text-ink-soft hover:bg-parchment-200">Ch. {m}</button>
              ))}
            </div>
          </>
        )}
      </div>

      {isLoading ? <Spinner /> : error ? <ErrorBox error={error} /> : (
        <div className="space-y-2">
          {rows.map((b) => (
            <Link key={b.slug} to={`/characters/${b.slug}`}
              className="panel group flex items-center gap-3 p-3 transition hover:-translate-y-0.5">
              <span className="w-8 text-center font-display text-2xl font-black text-treasure">{b.rank}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-lg font-bold leading-tight truncate">
                    {b.name}{" "}
                    {b.epithet && <span className="text-sm italic text-ink-faint">"{b.epithet}"</span>}
                  </span>
                  <span className="font-stamp font-bold text-pirate whitespace-nowrap">
                    {berry(b.amount)} {b.is_frozen && <span className="text-xs text-ink-faint">❄</span>}
                  </span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded bg-parchment-200 dark:bg-florian-700">
                  <div className="h-full rounded bg-gradient-to-r from-treasure via-treasure-light to-pirate transition-all duration-500"
                    style={{ width: `${(b.amount / max) * 100}%` }} />
                </div>
                <p className="mt-0.5 truncate text-xs text-ink-faint">{b.note}{b.crew ? ` · ${b.crew.name}` : ""}</p>
              </div>
            </Link>
          ))}
          {!rows.length && <p className="text-ink-faint italic">No bounties known at this point in the story yet.</p>}
        </div>
      )}
    </div>
  );
}
