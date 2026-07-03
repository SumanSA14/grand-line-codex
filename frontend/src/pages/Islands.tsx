import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useIslands } from "../api";
import { PageHeader, Spinner, ErrorBox, SpoilerVeil } from "../components/ui";

const REGION_COLOR: Record<string, string> = {
  East_Blue: "#3c7a89", West_Blue: "#3c7a89", North_Blue: "#3c7a89", South_Blue: "#3c7a89",
  Grand_Line: "#c2873b", New_World: "#b23a2e", Calm_Belt: "#6e5a40", Sky: "#7fd8e8", Other: "#1f4e5f",
};

export default function Islands() {
  const { data, isLoading, error } = useIslands();
  const [hover, setHover] = useState<string | null>(null);
  const navigate = useNavigate();
  if (isLoading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  const islands = data?.results ?? [];

  return (
    <div>
      <PageHeader kicker="Sea Chart" title="World Map & Islands"
        sub="The Grand Line splits Paradise from the New World. Click an island to chart your course." />

      {/* stylized chart */}
      <div className="panel mb-6 overflow-x-auto p-2">
        <svg viewBox="0 0 100 80" className="min-w-[680px] w-full" style={{ aspectRatio: "100/80" }}>
          {/* Red Line */}
          <line x1="56" y1="0" x2="56" y2="80" stroke="#8c2f22" strokeWidth="0.7" strokeDasharray="1 1" opacity="0.6" />
          <text x="56.5" y="6" fontSize="2" fill="#be2a1e" fontFamily="Anton">RED LINE</text>
          {/* Grand Line band */}
          <line x1="28" y1="52" x2="95" y2="48" stroke="#c2873b" strokeWidth="0.4" strokeDasharray="0.8 0.8" opacity="0.5" />
          {islands.map((i) => (
            <g key={i.slug} transform={`translate(${i.map_x}, ${i.map_y * 0.8})`}
               style={{ cursor: "pointer" }}
               onMouseEnter={() => setHover(i.slug)} onMouseLeave={() => setHover(null)}
               onClick={() => navigate(`/islands/${i.slug}`)}>
              <circle r={hover === i.slug ? 2 : 1.3} fill={REGION_COLOR[i.region] || "#1f4e5f"}
                      stroke="#2b2118" strokeWidth="0.15" />
              {hover === i.slug && (
                <text x="0" y="-2.5" fontSize="2.2" textAnchor="middle" fill="#14161c" fontFamily="Archivo" fontWeight="800">{i.name}</text>
              )}
            </g>
          ))}
        </svg>
      </div>

      {/* list grouped by region */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {islands.map((i) => (
          <Link key={i.slug} to={`/islands/${i.slug}`} className="panel p-4 transition hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <SpoilerVeil chapter={i.spoiler_chapter}><span className="font-display text-lg font-bold">🏝️ {i.name}</span></SpoilerVeil>
              <span className="h-3 w-3 rounded-full" style={{ background: REGION_COLOR[i.region] }} />
            </div>
            <p className="text-xs text-ink-faint">{i.region.replace(/_/g, " ")}{i.sea ? ` · ${i.sea}` : ""}</p>
            {i.climate_or_type && <p className="text-sm text-ink-soft dark:text-parchment-200">{i.climate_or_type}</p>}
            <p className="mt-1 line-clamp-2 text-sm text-ink-soft dark:text-parchment-200">{i.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
