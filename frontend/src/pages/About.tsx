import { Link } from "react-router-dom";
import { useMeta } from "../api";
import { PageHeader, Spinner } from "../components/ui";

export default function About() {
  const { data, isLoading } = useMeta();
  return (
    <div className="max-w-2xl">
      <PageHeader kicker="The Ship's Log" title="About the Codex"
        sub="A fan-made, spoiler-aware One Piece encyclopedia." />
      <div className="panel space-y-4 p-6 leading-relaxed text-ink-soft dark:text-parchment-200">
        <p>
          The <strong className="text-ink dark:text-parchment-50">Grand Line Codex</strong> is a love letter to
          One Piece, built for fans who are at wildly different points in the story. Set your{" "}
          <strong>Sea Prism Stone</strong> ceiling once and everything ahead stays sealed — browse freely without
          fear of getting nuked by a bounty jump or a Joy Boy reveal.
        </p>
        <p>What makes it different from a generic wiki:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>A spoiler shield that travels with you across every page.</li>
          <li>Canon-certainty badges (Canon / SBS / Databook / Implied / Fan theory).</li>
          <li>Visual tools — bounty scrubber, relationship graph, compare mode.</li>
          <li>A clean, ad-free, themed reading experience that works on mobile.</li>
        </ul>
        {isLoading ? <Spinner /> : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {Object.entries(data?.counts ?? {}).map(([k, v]) => (
              <div key={k} className="panel-flat p-2 text-center">
                <p className="font-display text-xl font-black text-treasure">{v}</p>
                <p className="font-stamp text-[10px] uppercase tracking-wider text-ink-faint">{k.replace("_", " ")}</p>
              </div>
            ))}
          </div>
        )}
        <p className="text-sm text-ink-faint">
          One Piece is © Eiichiro Oda / Shueisha / Toei Animation. This is a non-commercial fan project and is not
          affiliated with or endorsed by the rights holders. Lore text is fan-curated; no official artwork is hosted here.
        </p>
        <Link to="/" className="codex-link">◂ Back to the helm</Link>
      </div>
    </div>
  );
}
