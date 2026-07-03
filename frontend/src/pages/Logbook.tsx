import { Link } from "react-router-dom";
import { useLogbook } from "../store";
import { PageHeader, EmptyState } from "../components/ui";

const TYPE_ROUTE: Record<string, string> = {
  character: "/characters", "devil-fruit": "/devil-fruits", crew: "/crews", island: "/islands",
};
const TYPE_ICON: Record<string, string> = {
  character: "🏴‍☠️", "devil-fruit": "🍥", crew: "⚓", island: "🏝️",
};

export default function Logbook() {
  const { favorites, visited } = useLogbook();
  const grouped: Record<string, typeof favorites> = {};
  favorites.forEach((f) => { (grouped[f.type] ||= []).push(f); });

  return (
    <div>
      <PageHeader kicker="Your Voyage" title="My Logbook"
        sub="Your favourites and the trail of entries you've explored — saved right here on your device." />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="panel p-4 text-center">
          <p className="font-display text-3xl font-black text-treasure">{favorites.length}</p>
          <p className="font-stamp text-xs uppercase tracking-wider text-ink-faint">Favourites</p>
        </div>
        <div className="panel p-4 text-center">
          <p className="font-display text-3xl font-black text-marine-deep dark:text-marine-bright">{visited.length}</p>
          <p className="font-stamp text-xs uppercase tracking-wider text-ink-faint">Entries explored</p>
        </div>
      </div>

      {favorites.length === 0 ? (
        <EmptyState>No favourites yet. Tap the ☆ on any entry to record it in your logbook.</EmptyState>
      ) : (
        <div className="space-y-5">
          {Object.entries(grouped).map(([type, items]) => (
            <section key={type}>
              <h2 className="mb-2 font-display text-xl font-bold capitalize">{TYPE_ICON[type]} {type.replace("-", " ")}s</h2>
              <div className="flex flex-wrap gap-2">
                {items.map((f) => (
                  <Link key={f.slug} to={`${TYPE_ROUTE[f.type]}/${f.slug}`}
                    className="chip border-ink/20 text-ink hover:bg-parchment-200 dark:text-parchment-100 dark:hover:bg-florian-700">
                    ★ {f.name}
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
