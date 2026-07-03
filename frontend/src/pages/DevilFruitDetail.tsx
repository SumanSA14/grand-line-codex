import { Link, useParams } from "react-router-dom";
import { useDevilFruit } from "../api";
import { DF_TYPE_STYLE } from "../lib/format";
import { Spinner, ErrorBox, CanonBadge, FavButton } from "../components/ui";

export default function DevilFruitDetail() {
  const { slug = "" } = useParams();
  const { data: d, isLoading, error } = useDevilFruit(slug);
  if (isLoading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  if (!d) return null;

  return (
    <div className="max-w-3xl">
      <Link to="/devil-fruits" className="codex-link text-sm">◂ All Devil Fruits</Link>
      <div className="panel mt-3 p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-5xl">🍥</span>
            <div>
              <h1 className="text-3xl font-black">{d.name}</h1>
              {d.name_jp && <p className="font-display text-ink-faint">{d.name_jp}</p>}
              {d.english_name && <p className="text-sm text-ink-soft dark:text-parchment-200">{d.english_name}</p>}
            </div>
          </div>
          <FavButton type="devil-fruit" slug={d.slug} name={d.name} />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={`chip ${DF_TYPE_STYLE[d.type] || ""}`}>{d.type}</span>
          {d.subtype && <span className="chip border-ink/20 text-ink-soft">{d.subtype}</span>}
          <CanonBadge tier={d.canon_tier} />
          {d.first_appearance_chapter ? <span className="chip border-ink/20 text-ink-faint">Debut Ch. {d.first_appearance_chapter}</span> : null}
        </div>

        <p className="mt-4 leading-relaxed text-ink-soft dark:text-parchment-200">{d.description}</p>

        {d.is_awakened_known && d.awakening_description && (
          <div className="mt-4 rounded-md border border-treasure/40 bg-treasure/10 p-4">
            <p className="font-stamp uppercase tracking-wider text-xs text-treasure">⚡ Awakening</p>
            <p className="mt-1 text-ink-soft dark:text-parchment-100">{d.awakening_description}</p>
          </div>
        )}

        {d.user && (
          <p className="mt-4">Current user:{" "}
            <Link to={`/characters/${d.user.slug}`} className="codex-link font-display text-lg">{d.user.name}</Link>
          </p>
        )}
      </div>
    </div>
  );
}
