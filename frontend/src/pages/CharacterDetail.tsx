import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useCharacter } from "../api";
import { useLogbook } from "../store";
import { berry, HAKI_COLOR, DF_TYPE_STYLE, gradeLabel, statusDot } from "../lib/format";
import { Spinner, ErrorBox, CanonBadge, FavButton, Stat, SpoilerVeil } from "../components/ui";
import { WantedPoster } from "../components/WantedPoster";

const KIND_STYLE: Record<string, string> = {
  family: "text-pirate", crew: "text-marine-deep", mentor: "text-treasure",
  rival: "text-purple-700", ally: "text-marine", enemy: "text-pirate-deep", captor: "text-ink-faint",
};

export default function CharacterDetail() {
  const { slug = "" } = useParams();
  const { data: c, isLoading, error } = useCharacter(slug);
  const { markVisited } = useLogbook();
  useEffect(() => { if (c) markVisited(`character:${slug}`); }, [c, slug, markVisited]);

  if (isLoading) return <Spinner label="Pulling the file…" />;
  if (error) return <ErrorBox error={error} />;
  if (!c) return null;

  return (
    <div>
      <Link to="/characters" className="codex-link text-sm">◂ All characters</Link>

      <div className="mt-3 grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* left: poster + quick facts */}
        <div className="space-y-4">
          <div className="mx-auto">
            <WantedPoster name={c.name} epithet={c.epithet} bounty={c.current_bounty} imageUrl={c.image_url} size="lg" />
          </div>
          <div className="panel p-4">
            <p className="font-stamp uppercase tracking-wider text-xs text-ink-faint mb-2">Vital Stats</p>
            <dl className="space-y-1.5 text-sm">
              <Row k="Status" v={<span className="inline-flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${statusDot(c.status)}`} />{c.status}</span>} />
              <Row k="Age" v={c.age} />
              <Row k="Height" v={c.height_cm ? `${c.height_cm} cm` : "—"} />
              <Row k="Birthday" v={c.birthday} />
              <Row k="Blood type" v={c.blood_type} />
              <Row k="Origin" v={c.origin_island ? <Link className="codex-link" to={`/islands/${c.origin_island.slug}`}>{c.origin_island.name}</Link> : "—"} />
              <Row k="Race" v={c.race?.name} />
              <Row k="Occupation" v={c.occupation} />
              <Row k="Debut" v={c.first_appearance_chapter ? `Ch. ${c.first_appearance_chapter}` : "—"} />
            </dl>
          </div>
        </div>

        {/* right */}
        <div className="space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-black">{c.name}</h1>
              {c.name_jp && <span className="font-display text-xl text-ink-faint">{c.name_jp}</span>}
              <CanonBadge tier={c.canon_tier} />
              <FavButton type="character" slug={c.slug} name={c.name} />
            </div>
            {c.epithet && <p className="mt-1 text-xl italic text-treasure">"{c.epithet}"</p>}
            <p className="mt-3 max-w-3xl leading-relaxed text-ink-soft dark:text-parchment-200">{c.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat label="Bounty" value={<SpoilerVeil chapter={0}><span className="text-pirate">{berry(c.current_bounty)}</span></SpoilerVeil>} />
            <Stat label="Crew" value={c.crew ? <Link className="codex-link" to={`/crews/${c.crew.slug}`}>{c.crew.name}</Link> : "—"} />
            <Stat label="Dream" value={c.dream} />
            <Stat label="Favorite food" value={c.favorite_food} />
          </div>

          {/* devil fruit */}
          {c.devil_fruit && (
            <section className="panel p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black">🍥 Devil Fruit</h2>
                <span className={`chip ${DF_TYPE_STYLE[c.devil_fruit.type] || ""}`}>{c.devil_fruit.subtype || c.devil_fruit.type}</span>
              </div>
              <Link to={`/devil-fruits/${c.devil_fruit.slug}`} className="codex-link mt-1 inline-block font-display text-lg">{c.devil_fruit.name}</Link>
              {c.devil_fruit.english_name && <span className="ml-2 text-sm text-ink-faint">({c.devil_fruit.english_name})</span>}
              <p className="mt-1 text-sm text-ink-soft dark:text-parchment-200">{c.devil_fruit.description}</p>
              {c.devil_fruit.is_awakened_known && <span className="chip mt-2 border-treasure/50 bg-treasure/10 text-treasure">⚡ Awakening shown</span>}
            </section>
          )}

          {/* haki */}
          {c.haki.length > 0 && (
            <section className="panel p-4">
              <h2 className="text-xl font-black">⚡ Haki</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {c.haki.map((h) => (
                  <span key={h.slug} className={`chip border-ink/20 ${HAKI_COLOR[h.type] || ""}`}>
                    {h.is_advanced ? "★ " : ""}{h.name} · {h.proficiency}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* swords + attacks */}
          <div className="grid gap-5 md:grid-cols-2">
            {c.swords.length > 0 && (
              <section className="panel p-4">
                <h2 className="text-lg font-black">⚔️ Blades</h2>
                <ul className="mt-2 space-y-1 text-sm">
                  {c.swords.map((w) => (
                    <li key={w.slug}><span className="font-display">{w.name}</span>
                      <span className="text-ink-faint"> — {gradeLabel(w.grade)}</span>
                      {w.is_cursed && <span className="text-pirate"> (cursed)</span>}</li>
                  ))}
                </ul>
              </section>
            )}
            {c.attacks.length > 0 && (
              <section className="panel p-4">
                <h2 className="text-lg font-black">💥 Techniques</h2>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {c.attacks.map((a) => (
                    <li key={a.slug}><span className="font-display">{a.name}</span>
                      {a.style && <span className="text-ink-faint"> · {a.style}</span>}
                      <p className="text-xs text-ink-soft dark:text-parchment-200">{a.description}</p></li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* bounty history */}
          {c.bounties.length > 0 && (
            <section className="panel p-4">
              <h2 className="text-xl font-black">💰 Bounty History</h2>
              <div className="mt-3 space-y-2">
                {c.bounties.map((b, i) => {
                  const max = Math.max(...c.bounties.map((x) => x.amount), 1);
                  return (
                    <div key={i}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-stamp text-pirate">{berry(b.amount)} {b.is_frozen && <span className="text-ink-faint">(frozen)</span>}</span>
                        <span className="text-xs text-ink-faint">Ch. {b.effective_chapter} — {b.note}</span>
                      </div>
                      <div className="mt-0.5 h-2 w-full overflow-hidden rounded bg-parchment-200 dark:bg-florian-700">
                        <div className="h-full rounded bg-gradient-to-r from-treasure to-pirate" style={{ width: `${(b.amount / max) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* relationships */}
          {c.relationships.length > 0 && (
            <section className="panel p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black">🕸️ Bonds</h2>
                <Link to="/tools/graph" className="codex-link text-sm">See the full graph ▸</Link>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {c.relationships.map((r, i) => (
                  <Link key={i} to={`/characters/${r.other.slug}`}
                    className="chip border-ink/20 hover:bg-parchment-200 dark:hover:bg-florian-700">
                    <span className={KIND_STYLE[r.kind] || ""}>{r.kind}</span>
                    <span className="text-ink dark:text-parchment-100">{r.other.name}</span>
                    {r.label && <span className="text-ink-faint">· {r.label}</span>}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-ink/10 pb-1 last:border-0 dark:border-florian-600/40">
      <dt className="font-stamp uppercase text-[10px] tracking-wider text-ink-faint">{k}</dt>
      <dd className="text-right font-body">{v || "—"}</dd>
    </div>
  );
}
