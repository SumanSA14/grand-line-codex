import { Link, useParams } from "react-router-dom";
import { useCrew } from "../api";
import { ORG_LABEL } from "../lib/format";
import { Spinner, ErrorBox, CanonBadge } from "../components/ui";
import { CharacterCard } from "../components/CharacterCard";

export default function CrewDetail() {
  const { slug = "" } = useParams();
  const { data: c, isLoading, error } = useCrew(slug);
  if (isLoading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  if (!c) return null;

  return (
    <div>
      <Link to="/crews" className="codex-link text-sm">◂ All crews</Link>
      <div className="panel mt-3 p-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-4xl font-black">{c.name}</h1>
          {c.name_jp && <span className="font-display text-xl text-ink-faint">{c.name_jp}</span>}
          <CanonBadge tier={c.canon_tier} />
        </div>
        <p className="mt-1 font-stamp uppercase tracking-wider text-sm text-marine">{ORG_LABEL[c.org_type]} · {c.status}</p>
        {c.captain_name && c.captain_name !== "—" && <p className="mt-1 text-ink-soft dark:text-parchment-200">Captain: {c.captain_name}</p>}
        <p className="mt-3 max-w-3xl leading-relaxed text-ink-soft dark:text-parchment-200">{c.description}</p>
      </div>

      <h2 className="mb-3 mt-6 text-2xl font-black">Members in the Codex</h2>
      {!c.members.length ? (
        <p className="text-ink-faint italic">No individual members charted yet for this organization.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {c.members.map((m: any) => <CharacterCard key={m.slug} c={m} />)}
        </div>
      )}
    </div>
  );
}
