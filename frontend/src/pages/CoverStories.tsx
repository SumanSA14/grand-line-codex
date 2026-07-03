import { useCoverStories } from "../api";
import { PageHeader, Spinner, ErrorBox, CanonBadge, SpoilerVeil } from "../components/ui";
import { Reveal } from "../components/Reveal";

export default function CoverStories() {
  const { data, isLoading, error } = useCoverStories();
  if (isLoading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;

  return (
    <div>
      <PageHeader kicker="The colored pages" title="Cover-Story Side-Adventures"
        sub="The mini-arcs that run in the chapter cover pages — quietly seeding payoffs decades before they land in the main story." />

      <div className="space-y-4">
        {(data?.results ?? []).map((c, i) => (
          <Reveal key={c.slug} delay={i * 40}>
            <article className="panel grid gap-4 p-5 md:grid-cols-[auto_1fr] md:p-6">
              <div className="flex md:w-24 md:flex-col md:items-start">
                <span className="font-poster text-3xl text-pirate">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-extrabold">
                    <SpoilerVeil chapter={c.spoiler_chapter}>{c.title}</SpoilerVeil>
                  </h2>
                  <CanonBadge tier={c.canon_tier} />
                  {c.chapter_span && <span className="chip border-ink/10 text-ink-faint">{c.chapter_span}</span>}
                </div>
                {c.featured && <p className="mt-1 text-sm italic text-ink-faint">Featuring: {c.featured}</p>}
                <p className="mt-2 text-ink-soft dark:text-parchment-200">{c.summary}</p>
                {c.significance && (
                  <div className="mt-3 rounded-xl border border-treasure/30 bg-treasure/5 p-3">
                    <p className="font-stamp text-[10px] font-bold uppercase tracking-widest text-treasure">Why it matters</p>
                    <p className="mt-0.5 text-sm text-ink-soft dark:text-parchment-200">
                      <SpoilerVeil chapter={c.spoiler_chapter}>{c.significance}</SpoilerVeil>
                    </p>
                  </div>
                )}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
