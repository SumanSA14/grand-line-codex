import { useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useGraph } from "../../api";
import { berryShort } from "../../lib/format";
import { PageHeader, Spinner, ErrorBox } from "../../components/ui";
import type { GraphData } from "../../types";

const W = 820, H = 600;

const KIND_COLOR: Record<string, string> = {
  family: "#b23a2e", crew: "#1f4e5f", mentor: "#c2873b",
  rival: "#7c3aed", ally: "#1769c4", enemy: "#8c2f22", captor: "#6e5a40",
};
const KINDS = ["family", "crew", "mentor", "rival", "ally", "enemy", "captor"];

// deterministic pseudo-random from a string (stable layout)
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967295;
}

function simulate(g: GraphData): Record<string, { x: number; y: number }> {
  const pos: Record<string, { x: number; y: number; vx: number; vy: number }> = {};
  g.nodes.forEach((n) => {
    pos[n.slug] = {
      x: W / 2 + (hash(n.slug) - 0.5) * W * 0.7,
      y: H / 2 + (hash(n.slug + "y") - 0.5) * H * 0.7,
      vx: 0, vy: 0,
    };
  });
  const ITER = 300;
  for (let it = 0; it < ITER; it++) {
    const k = 1 - it / ITER; // cooling
    // repulsion
    for (let i = 0; i < g.nodes.length; i++) {
      const a = pos[g.nodes[i].slug];
      for (let j = i + 1; j < g.nodes.length; j++) {
        const b = pos[g.nodes[j].slug];
        let dx = a.x - b.x, dy = a.y - b.y;
        let d2 = dx * dx + dy * dy || 0.01;
        const f = 2600 / d2;
        const d = Math.sqrt(d2);
        const fx = (dx / d) * f, fy = (dy / d) * f;
        a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
      }
    }
    // springs
    g.edges.forEach((e) => {
      const a = pos[e.source], b = pos[e.target];
      if (!a || !b) return;
      let dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
      const f = (d - 90) * 0.02;
      const fx = (dx / d) * f, fy = (dy / d) * f;
      a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
    });
    // gravity + integrate
    g.nodes.forEach((n) => {
      const p = pos[n.slug];
      p.vx += (W / 2 - p.x) * 0.005;
      p.vy += (H / 2 - p.y) * 0.005;
      p.x += p.vx * 0.5 * k; p.y += p.vy * 0.5 * k;
      p.vx *= 0.85; p.vy *= 0.85;
      p.x = Math.max(30, Math.min(W - 30, p.x));
      p.y = Math.max(30, Math.min(H - 30, p.y));
    });
  }
  const out: Record<string, { x: number; y: number }> = {};
  Object.entries(pos).forEach(([k, v]) => (out[k] = { x: v.x, y: v.y }));
  return out;
}

export default function RelationshipGraph() {
  const [kind, setKind] = useState("");
  const { data, isLoading, error } = useGraph(kind || undefined);
  const [hover, setHover] = useState<string | null>(null);
  const [pos, setPos] = useState<Record<string, { x: number; y: number }> | null>(null);
  const navigate = useNavigate();
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<string | null>(null);

  const layout = useMemo(() => {
    if (!data) return {};
    return simulate(data);
  }, [data]);
  const positions = pos ?? layout;

  const neighbors = useMemo(() => {
    const m: Record<string, Set<string>> = {};
    data?.edges.forEach((e) => {
      (m[e.source] ||= new Set()).add(e.target);
      (m[e.target] ||= new Set()).add(e.source);
    });
    return m;
  }, [data]);

  function pointer(e: React.PointerEvent) {
    if (!drag.current || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    setPos({ ...(pos ?? layout), [drag.current]: { x, y } });
  }

  if (isLoading) return <Spinner label="Charting the bonds…" />;
  if (error) return <ErrorBox error={error} />;
  if (!data) return null;

  return (
    <div>
      <PageHeader kicker="Bonds of the Sea" title="Relationship Graph"
        sub="Who's tied to whom — drag the nodes, hover to spotlight a web, click to open a profile." />

      <div className="mb-4 flex flex-wrap gap-1.5">
        <button onClick={() => setKind("")} className={`chip border-ink/20 ${!kind ? "bg-ink text-parchment-50" : ""}`}>All bonds</button>
        {KINDS.map((k) => (
          <button key={k} onClick={() => setKind(kind === k ? "" : k)}
            className="chip capitalize" style={{
              borderColor: KIND_COLOR[k],
              color: kind === k ? "#fff" : KIND_COLOR[k],
              background: kind === k ? KIND_COLOR[k] : "transparent",
            }}>{k}</button>
        ))}
      </div>

      <div className="panel overflow-hidden p-1">
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full touch-none"
             style={{ aspectRatio: `${W}/${H}` }}
             onPointerMove={pointer} onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)}>
          {data.edges.map((e, i) => {
            const a = positions[e.source], b = positions[e.target];
            if (!a || !b) return null;
            const active = !hover || hover === e.source || hover === e.target;
            return (
              <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                stroke={KIND_COLOR[e.kind] || "#888"} strokeWidth={active ? 1.6 : 0.5}
                opacity={active ? 0.7 : 0.12} />
            );
          })}
          {data.nodes.map((n) => {
            const p = positions[n.slug];
            if (!p) return null;
            const r = 7 + Math.min(10, Math.log10((n.bounty || 1) + 1) * 1.6);
            const active = !hover || hover === n.slug || neighbors[hover]?.has(n.slug);
            // labels declutter on big graphs: on hover, only the spotlighted
            // node + neighbours; otherwise label small/filtered sets fully, and
            // on the full graph keep just the big names (billion+ bounties).
            const showLabel = hover ? active : (data.nodes.length <= 45 || (n.bounty || 0) >= 1_000_000_000);
            return (
              <g key={n.slug} transform={`translate(${p.x},${p.y})`}
                 style={{ cursor: "grab" }}
                 opacity={active ? 1 : 0.25}
                 onPointerDown={(e) => { drag.current = n.slug; (e.target as Element).setPointerCapture?.(e.pointerId); }}
                 onMouseEnter={() => setHover(n.slug)} onMouseLeave={() => setHover(null)}
                 onClick={() => { if (!drag.current) navigate(`/characters/${n.slug}`); }}>
                <circle r={r} fill="#efe2c4" stroke="#2a1f14" strokeWidth="1.5" />
                <circle r={r - 3} fill={`hsl(${(hash(n.crew) * 360) | 0},45%,45%)`} />
                {showLabel && (
                  <text y={-r - 3} textAnchor="middle" fontSize="11" fontFamily="Archivo" fontWeight="800"
                        fill="#14161c" style={{ pointerEvents: "none" }}>{n.name}</text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <p className="mt-2 text-center text-xs text-ink-faint">
        {data.nodes.length} characters · {data.edges.length} bonds · node size ∝ bounty · colour = crew
      </p>
    </div>
  );
}
