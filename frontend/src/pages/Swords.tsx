import { Link } from "react-router-dom";
import { useSwords } from "../api";
import { gradeLabel } from "../lib/format";
import { PageHeader, Spinner, ErrorBox } from "../components/ui";

const GRADE_STYLE: Record<string, string> = {
  Saijo_O_Wazamono: "border-treasure-gold/60 bg-treasure/10 text-treasure",
  O_Wazamono: "border-marine/40 bg-marine/5 text-marine-deep",
  Ryo_Wazamono: "border-ink/30 text-ink-soft",
  Wazamono: "border-ink/20 text-ink-faint",
  unranked: "border-ink/15 text-ink-faint",
  unknown: "border-ink/15 text-ink-faint",
};

export default function Swords() {
  const { data, isLoading, error } = useSwords();
  if (isLoading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;

  return (
    <div>
      <PageHeader kicker="Meito" title="Named Blades"
        sub="The graded meito of the Wazamono ranking — from Skillful Grade up to the twelve Supreme Grade." />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(data?.results ?? []).map((w) => (
          <div key={w.slug} className="panel p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display text-lg font-bold">⚔️ {w.name}</p>
                {w.name_jp && <p className="text-xs text-ink-faint">{w.name_jp}</p>}
              </div>
              {w.is_cursed && <span className="chip border-pirate/40 bg-pirate/5 text-pirate">Cursed</span>}
            </div>
            <span className={`chip mt-2 ${GRADE_STYLE[w.grade] || ""}`}>{gradeLabel(w.grade)}</span>
            <p className="mt-2 text-sm text-ink-soft dark:text-parchment-200">{w.description}</p>
            {w.owner && (
              <p className="mt-2 text-sm">Wielder:{" "}
                <Link to={`/characters/${w.owner.slug}`} className="codex-link font-display">{w.owner.name}</Link>
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
