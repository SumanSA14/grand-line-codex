import { Link } from "react-router-dom";
import { useHaki } from "../api";
import { HAKI_COLOR } from "../lib/format";
import { PageHeader, Spinner, ErrorBox, CanonBadge } from "../components/ui";
import type { HakiEntry } from "../types";

const TYPE_META: Record<string, { icon: string; label: string; blurb: string }> = {
  observation: { icon: "👁️", label: "Observation (Kenbunshoku)", blurb: "Sense presence, emotion, and intent — and dodge what's coming." },
  armament: { icon: "✊", label: "Armament (Busoshoku)", blurb: "Invisible armor that hardens the body and strikes Logia users." },
  conquerors: { icon: "👑", label: "Conqueror's (Haoshoku)", blurb: "The will of a king — one in a million is born with it." },
};

export default function Haki() {
  const { data, isLoading, error } = useHaki();
  if (isLoading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;

  const byType: Record<string, HakiEntry[]> = { observation: [], armament: [], conquerors: [] };
  (data?.results ?? []).forEach((h) => { (byType[h.type] ||= []).push(h); });

  return (
    <div>
      <PageHeader kicker="The Will" title="Haki"
        sub="The three colours of Haki — the latent willpower that lets fighters surpass the impossible." />

      <div className="space-y-6">
        {Object.entries(TYPE_META).map(([type, meta]) => (
          <section key={type} className="panel p-5">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{meta.icon}</span>
              <div>
                <h2 className={`text-2xl font-black ${HAKI_COLOR[type]}`}>{meta.label}</h2>
                <p className="text-sm text-ink-soft dark:text-parchment-200">{meta.blurb}</p>
              </div>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {(byType[type] ?? []).map((h) => (
                <div key={h.slug} className="panel-flat p-3">
                  <div className="flex items-center gap-2">
                    <p className="font-display font-bold">{h.is_advanced ? "★ " : ""}{h.name}</p>
                    {h.is_advanced && <span className="chip border-treasure/50 bg-treasure/10 text-treasure">Advanced</span>}
                    <CanonBadge tier="confirmed" />
                  </div>
                  <p className="mt-1 text-sm text-ink-soft dark:text-parchment-200">{h.description}</p>
                  {h.users.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {h.users.map((u) => (
                        <Link key={u.slug} to={`/characters/${u.slug}`}
                          className="chip border-ink/15 text-ink-soft hover:bg-parchment-200 dark:hover:bg-florian-700">
                          {u.name} <span className="text-ink-faint">· {u.proficiency}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
