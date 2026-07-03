import { Link } from "react-router-dom";
import { useSagas } from "../api";
import { PageHeader, Spinner, ErrorBox, SpoilerVeil } from "../components/ui";
import { resolveArc } from "../lib/arcs";
import { Reveal } from "../components/Reveal";

export default function Sagas() {
  const { data, isLoading, error } = useSagas();
  if (isLoading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;

  const sagas = data?.results ?? [];

  return (
    <div>
      <PageHeader
        kicker="The Voyage"
        title="the grand line, saga by saga"
        sub="Every leg of the greatest adventure ever told — from a straw hat in a sleepy village to the final island. Drop anchor at any arc to relive what happened there."
      />

      <div className="relative mt-2">
        {/* the vertical journey line */}
        <div className="pointer-events-none absolute bottom-2 left-[18px] top-2 w-[3px] rounded bg-gradient-to-b from-treasure via-pirate/50 to-marine/60 sm:left-[22px]" />

        <div className="space-y-8">
          {sagas.map((sg, idx) => {
            const arc = resolveArc(sg.name || sg.slug);
            const accent = arc?.accent ?? "#2fa4b8";
            return (
              <Reveal key={sg.slug}>
                <section className="relative pl-12 sm:pl-16">
                  {/* node */}
                  <span
                    className="absolute left-0 top-1 flex h-9 w-9 items-center justify-center rounded-full border-2 bg-parchment-50 text-lg shadow-card dark:bg-florian-900 sm:h-11 sm:w-11 sm:text-xl"
                    style={{ borderColor: accent }}
                  >
                    <span>{arc?.emoji ?? "🧭"}</span>
                  </span>

                  <div className="overflow-hidden rounded-2xl border border-ink/10 bg-parchment-50 shadow-card dark:border-white/10 dark:bg-florian-900/60">
                    <div className="flex items-stretch">
                      <div className="w-1.5 shrink-0" style={{ background: accent }} />
                      <div className="min-w-0 flex-1 p-5 sm:p-6">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <p className="font-stamp text-[11px] font-bold uppercase tracking-[0.25em]" style={{ color: accent }}>
                            Chapter {idx + 1}
                          </p>
                          <span className="font-stamp text-[11px] uppercase tracking-wider text-ink-faint">
                            Ch. {sg.start_chapter}{sg.end_chapter ? `–${sg.end_chapter}` : "+"}
                          </span>
                        </div>
                        <h2 className="mt-1 font-poster text-3xl leading-none sm:text-4xl">{sg.name}</h2>
                        {arc && <p className="mt-1 text-sm font-semibold italic" style={{ color: accent }}>{arc.tag}</p>}
                        {arc && <p className="mt-3 max-w-3xl leading-relaxed text-ink-soft dark:text-parchment-200">{arc.blurb}</p>}

                        {/* the arcs / islands within this saga */}
                        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {sg.arcs.map((a) => (
                            <div key={a.slug} className="rounded-xl border border-ink/10 bg-white/60 p-3 transition hover:shadow-card dark:border-white/10 dark:bg-white/5">
                              <SpoilerVeil chapter={a.spoiler_chapter}>
                                <p className="font-display text-sm font-bold leading-tight">{a.name}</p>
                              </SpoilerVeil>
                              <p className="mt-0.5 text-[11px] text-ink-faint">
                                Ch. {a.start_chapter}{a.end_chapter ? `–${a.end_chapter}` : "+"}
                                {a.start_episode ? ` · Ep. ${a.start_episode}${a.end_episode ? `–${a.end_episode}` : ""}` : ""}
                              </p>
                              {a.island && (
                                <Link to={`/islands/${a.island.slug}`} className="codex-link mt-1 inline-block text-sm font-semibold">🏝️ {a.island.name}</Link>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </Reveal>
            );
          })}
        </div>
      </div>

      <div className="mt-10 rounded-2xl border border-treasure/30 bg-treasure/5 p-6 text-center">
        <p className="font-poster text-2xl">Ready to sail it yourself?</p>
        <p className="mt-1 text-ink-soft dark:text-parchment-200">Take the wheel and cross every one of these islands in 3D.</p>
        <Link to="/world" className="btn btn-primary mt-4 inline-flex">Set sail ▸</Link>
      </div>
    </div>
  );
}
