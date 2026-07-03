import { Link, useParams } from "react-router-dom";
import { useIsland } from "../api";
import { Spinner, ErrorBox } from "../components/ui";
import { CharacterImage } from "../components/CharacterImage";
import { resolveArc } from "../lib/arcs";

const REGION_LABEL: Record<string, string> = {
  East_Blue: "East Blue", West_Blue: "West Blue", North_Blue: "North Blue", South_Blue: "South Blue",
  Grand_Line: "Paradise · Grand Line", New_World: "The New World", Calm_Belt: "Calm Belt", Sky: "Sky Island", Other: "Grand Line",
};

export default function IslandDetail() {
  const { slug = "" } = useParams();
  const { data: i, isLoading, error } = useIsland(slug);
  if (isLoading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  if (!i) return null;

  const keyChars = (i.key_characters ?? []) as { slug: string | null; name: string; image_url: string; epithet: string }[];
  const arc = resolveArc(i.arc);

  return (
    <div>
      <Link to="/world" className="codex-link text-sm">◂ Back to the voyage</Link>

      {/* hero */}
      <div className="mt-3 overflow-hidden rounded-3xl border border-ink/10 bg-gradient-to-br from-marine to-marine-deep p-7 text-parchment-50 shadow-card dark:border-white/10">
        <p className="font-stamp text-xs font-bold uppercase tracking-[0.3em] text-treasure-light">
          {[REGION_LABEL[i.region] || i.region, i.arc].filter(Boolean).join(" · ")}
        </p>
        <h1 className="mt-1 font-poster text-5xl leading-none">🏝️ {i.name}</h1>
        {i.climate_or_type && <p className="mt-2 text-lg italic text-parchment-200">{i.climate_or_type}</p>}
        <p className="mt-3 max-w-3xl leading-relaxed text-parchment-100/90">{i.description}</p>
      </div>

      {/* about the arc this island belongs to */}
      {arc && (
        <section className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-parchment-50 shadow-card dark:border-white/10 dark:bg-florian-900/60">
          <div className="flex items-stretch">
            <div className="w-2 shrink-0" style={{ background: arc.accent }} />
            <div className="p-6">
              <p className="eyebrow">Part of the journey</p>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="section-title text-2xl">{arc.emoji} {arc.name}</h2>
                <span className="text-sm font-semibold italic" style={{ color: arc.accent }}>{arc.tag}</span>
              </div>
              <p className="mt-3 max-w-3xl leading-relaxed text-ink-soft dark:text-parchment-200">{arc.blurb}</p>
              <Link to="/sagas" className="codex-link mt-3 inline-block text-sm font-semibold">See the whole saga timeline ▸</Link>
            </div>
          </div>
        </section>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {/* what happened */}
          {i.what_happened && (
            <section className="panel p-6">
              <h2 className="section-title text-2xl">What happened here</h2>
              <p className="mt-3 leading-relaxed text-ink-soft dark:text-parchment-200">{i.what_happened}</p>
            </section>
          )}

          {/* key events */}
          {i.key_events?.length > 0 && (
            <section className="panel p-6">
              <p className="eyebrow">Log of events</p>
              <h2 className="section-title mt-1 text-2xl">Key moments</h2>
              <ol className="relative mt-4 space-y-3 border-l-2 border-treasure/40 pl-5">
                {i.key_events.map((e: string, k: number) => (
                  <li key={k} className="relative">
                    <span className="absolute -left-[27px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-treasure bg-parchment-50 dark:bg-florian-800" />
                    <p className="text-ink-soft dark:text-parchment-200">{e}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* trivia */}
          {i.trivia?.length > 0 && (
            <section className="panel p-6">
              <h2 className="section-title text-2xl">⚓ Did you know?</h2>
              <ul className="mt-3 space-y-2">
                {i.trivia.map((t: string, k: number) => (
                  <li key={k} className="flex gap-2 text-ink-soft dark:text-parchment-200">
                    <span className="text-treasure">✦</span><span>{t}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* who you'll meet */}
        <aside className="space-y-6">
          {keyChars.length > 0 && (
            <section className="panel p-5">
              <p className="eyebrow">Who you'll meet here</p>
              <h2 className="mt-1 font-display text-xl font-extrabold">Notable faces</h2>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {keyChars.map((c, k) => {
                  const inner = (
                    <>
                      <div className="relative aspect-square overflow-hidden rounded-xl bg-florian-800">
                        <CharacterImage src={c.image_url} name={c.name} monoSize="text-xl" />
                      </div>
                      <p className="mt-1 text-center text-[11px] font-semibold leading-tight line-clamp-2">{c.name}</p>
                    </>
                  );
                  return c.slug
                    ? <Link key={k} to={`/characters/${c.slug}`} className="group">{inner}</Link>
                    : <div key={k} className="opacity-80">{inner}</div>;
                })}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
