// Hand-drawn, richly animated SVG ships — detailed rigging, multiple sails,
// hull planking, bow spray, seagulls. One config per One Piece vessel.

type ShipCfg = {
  hull: string; hull2: string; sail: string; sail2: string; accent: string;
  figure: string; emblem?: string; kind?: "ship" | "sub" | "skiff";
};

const SHIPS: Record<string, ShipCfg> = {
  "thousand-sunny": { hull: "#c07a32", hull2: "#7d4c18", sail: "#f7eccb", sail2: "#e6d3a3", accent: "#e0a52a", figure: "🦁", emblem: "☀️" },
  "going-merry": { hull: "#d8c592", hull2: "#9c8453", sail: "#fcf8ee", sail2: "#e9dec3", accent: "#c0502f", figure: "🐏", emblem: "💀" },
  "oro-jackson": { hull: "#7a5230", hull2: "#3f2712", sail: "#efe6d0", sail2: "#d8cbac", accent: "#c79a3a", figure: "👑", emblem: "🏴‍☠️" },
  "moby-dick": { hull: "#356a92", hull2: "#173b56", sail: "#eef4ff", sail2: "#cfe0f2", accent: "#dfe9f5", figure: "🐋", emblem: "💀" },
  "red-force": { hull: "#9c3022", hull2: "#5f1c14", sail: "#ecdcb6", sail2: "#d6c191", accent: "#e23b2e", figure: "🔴", emblem: "💀" },
  "polar-tang": { hull: "#e6ad2e", hull2: "#a9781a", sail: "#1d2230", sail2: "#11151f", accent: "#1d2230", figure: "🩷", emblem: "🙂", kind: "sub" },
  "queen-mama-chanter": { hull: "#cf6396", hull2: "#9c3a66", sail: "#ffe5f0", sail2: "#f4c4da", accent: "#e23b2e", figure: "🍬", emblem: "👑" },
  "striker": { hull: "#6a4326", hull2: "#3e2718", sail: "#ff7a3d", sail2: "#ff5a1f", accent: "#ff5a1f", figure: "🔥", kind: "skiff" },
  "baratie": { hull: "#cf6a3a", hull2: "#8f4424", sail: "#f3dca2", sail2: "#e0c47f", accent: "#e0a52a", figure: "🐟", emblem: "🍴" },
  "sexy-foxy": { hull: "#8455a6", hull2: "#573672", sail: "#dec6ec", sail2: "#c6a6db", accent: "#e0a52a", figure: "🦊", emblem: "✦" },
};
const DEFAULT: ShipCfg = { hull: "#946233", hull2: "#5f3c18", sail: "#f2e8ce", sail2: "#ddceaa", accent: "#e0a52a", figure: "⚓", emblem: "💀" };

function Gull({ x, y, dur, delay }: { x: number; y: number; dur: number; delay: number }) {
  return (
    <g className="gull" style={{ animationDuration: `${dur}s`, animationDelay: `${delay}s` }}>
      <g transform={`translate(${x} ${y})`} className="gull-wing">
        <path d="M0 0 Q5 -6 10 0 Q15 -6 20 0" fill="none" stroke="#2a3340" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      </g>
    </g>
  );
}

export function AnimatedShip({ slug, className = "", full = false }: { slug: string; className?: string; full?: boolean }) {
  const c = SHIPS[slug] ?? DEFAULT;
  const kind = c.kind ?? "ship";
  const u = slug.replace(/[^a-z0-9]/gi, "");

  return (
    <svg viewBox="0 0 260 250" className={className} role="img" aria-label="ship">
      <defs>
        <linearGradient id={`hull-${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c.hull} /><stop offset="100%" stopColor={c.hull2} />
        </linearGradient>
        <linearGradient id={`sail-${u}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={c.sail} /><stop offset="100%" stopColor={c.sail2} />
        </linearGradient>
      </defs>

      {full && <>
        <Gull x={28} y={22} dur={9} delay={0} />
        <Gull x={70} y={40} dur={12} delay={2.5} />
      </>}

      {/* wake / foam */}
      <g>
        <ellipse className="foam-drift" cx="130" cy="224" rx="98" ry="9" fill="#d6f0f6" opacity="0.5" />
        <ellipse className="foam-drift" cx="130" cy="230" rx="74" ry="6" fill="#ffffff" opacity="0.4" style={{ animationDelay: "0.7s" }} />
      </g>

      <g className="ship-rock">
        {kind === "sub" ? (
          <>
            {/* propeller wash + trailing bubbles */}
            {[0, 1, 2].map((i) => <circle key={i} className="prop-wash" cx="30" cy="160" r={3 + i} fill="#bfe3ff" opacity="0.7" style={{ animationDelay: `${i * 0.4}s` }} />)}
            {[60, 96, 132].map((x, i) => <circle key={x} className="bubble-rise" cx={x} cy="196" r={2.5 + i} fill="#bfe3ff" opacity="0.7" style={{ animationDelay: `${i * 0.8}s` }} />)}
            {/* hull */}
            <ellipse cx="132" cy="166" rx="100" ry="42" fill={`url(#hull-${u})`} stroke={c.hull2} strokeWidth="2.5" />
            <path d="M40 150 Q132 128 224 150" fill="none" stroke="#ffffff" strokeWidth="3" opacity="0.25" /> {/* sheen */}
            <path d="M232 166 l22 -10 l0 20 Z" fill={c.hull2} /> {/* tail fin */}
            {/* conning tower */}
            <rect x="108" y="104" width="48" height="40" rx="10" fill={`url(#hull-${u})`} stroke={c.hull2} strokeWidth="2.5" />
            <rect x="120" y="112" width="24" height="3" rx="1.5" fill={c.hull2} opacity="0.6" />
            <rect x="128" y="74" width="7" height="34" fill="#3a4150" /><circle cx="131" cy="74" r="6" fill="#3a4150" />
            <circle className="glint" cx="131" cy="74" r="3" fill="#bfe3ff" />
            {/* portholes with glow */}
            {[84, 116, 148, 180].map((x) => <g key={x}><circle cx={x} cy="166" r="11" fill="#0c1c28" stroke={c.hull2} strokeWidth="2.5" /><circle cx={x} cy="166" r="6" fill="#7fd8e8" opacity="0.8" /></g>)}
            <text x="132" y="172" textAnchor="middle" fontSize="22">{c.figure}</text>
          </>
        ) : kind === "skiff" ? (
          <>
            <path d="M64 168 Q52 204 96 208 L168 208 Q210 204 198 168 Z" fill={`url(#hull-${u})`} stroke={c.hull2} strokeWidth="3" />
            <path d="M64 178 L198 178" stroke={c.hull2} strokeWidth="2" opacity="0.4" />
            <ellipse cx="131" cy="132" rx="40" ry="34" fill={c.sail} opacity="0.85" />
            <ellipse cx="131" cy="140" rx="24" ry="22" fill={c.accent} />
            <text x="131" y="158" textAnchor="middle" fontSize="40">{c.figure}</text>
            {full && [120, 150].map((x, i) => <circle key={x} className="bow-spray" cx={x} cy="206" r="5" fill="#fff" style={{ animationDelay: `${i * 0.5}s` }} />)}
          </>
        ) : (
          <>
            {/* rigging (drawn before sails so lines sit behind) */}
            <g stroke="#5a4326" strokeWidth="1.2" opacity="0.7" fill="none">
              <line x1="140" y1="34" x2="40" y2="170" /><line x1="140" y1="34" x2="244" y2="150" />
              <line x1="140" y1="60" x2="104" y2="172" /><line x1="140" y1="60" x2="176" y2="172" />
              <line x1="72" y1="96" x2="60" y2="158" />
            </g>

            {/* masts */}
            <rect x="137" y="32" width="6" height="142" rx="2" fill="#6b4a28" />
            <rect x="68" y="86" width="5" height="86" rx="2" fill="#6b4a28" /> {/* mizzen */}

            {/* bowsprit + jib */}
            <line x1="224" y1="168" x2="256" y2="146" stroke="#6b4a28" strokeWidth="4" strokeLinecap="round" />
            <path className="jib-flutter" d="M236 158 L252 148 L240 174 Z" fill={`url(#sail-${u})`} stroke={c.hull2} strokeWidth="1" />

            {/* topsail */}
            <rect x="104" y="44" width="72" height="4" rx="2" fill="#6b4a28" />
            <path className="sail-ripple" d="M110 50 Q140 64 110 90 L170 90 Q140 64 170 50 Z" fill={`url(#sail-${u})`} stroke={c.hull2} strokeWidth="1" opacity="0.96" />

            {/* mizzen sail */}
            <path className="sail-billow" d="M50 96 Q70 120 50 158 L86 158 Q70 120 86 96 Z" fill={`url(#sail-${u})`} stroke={c.hull2} strokeWidth="1" opacity="0.95" />

            {/* main yard + mainsail */}
            <rect x="84" y="68" width="112" height="5" rx="2.5" fill="#6b4a28" />
            <path className="sail-billow" d="M92 76 Q140 108 92 158 L188 158 Q140 108 188 76 Z" fill={`url(#sail-${u})`} stroke={c.hull2} strokeWidth="1.5" />
            <path d="M140 86 Q120 120 140 152" stroke={c.hull2} strokeWidth="1" opacity="0.25" fill="none" />
            {c.emblem && <text x="140" y="124" textAnchor="middle" fontSize="30" opacity="0.85">{c.emblem}</text>}

            {/* crow's nest */}
            <path d="M132 56 h16 v10 h-16 z" fill="#5a4326" /><rect x="130" y="54" width="20" height="3" fill="#6b4a28" />

            {/* flag + pennant */}
            <g transform="translate(143,32)"><path className="flag-wave" d="M0 0 L36 8 L0 18 Z" fill={c.accent} stroke={c.hull2} strokeWidth="0.6" /></g>
            <g transform="translate(70,86)"><path className="flag-wave" d="M0 0 L22 5 L0 11 Z" fill={c.accent} style={{ animationDelay: "0.4s" }} /></g>

            {/* hull */}
            <path d="M40 168 Q34 206 112 210 L196 208 Q240 205 226 172 Z" fill={`url(#hull-${u})`} stroke={c.hull2} strokeWidth="2.5" />
            {/* planking */}
            <path d="M44 182 Q120 190 224 184" stroke={c.hull2} strokeWidth="1" opacity="0.35" fill="none" />
            <path d="M48 196 Q120 204 218 196" stroke={c.hull2} strokeWidth="1" opacity="0.3" fill="none" />
            {/* accent stripe + gunwale */}
            <path d="M40 174 Q132 168 226 174" stroke={c.accent} strokeWidth="3.5" opacity="0.85" fill="none" />
            {/* gun ports */}
            {[78, 104, 130, 156, 182].map((x) => <circle key={x} cx={x} cy="188" r="4.5" fill="#0c0e13" opacity="0.45" />)}
            {/* stern castle */}
            <path d="M40 168 L40 146 L80 146 L80 170 Z" fill={`url(#hull-${u})`} stroke={c.hull2} strokeWidth="2" />
            <rect x="48" y="152" width="9" height="11" rx="1.5" fill="#ffd98a" opacity="0.85" /><rect x="63" y="152" width="9" height="11" rx="1.5" fill="#ffd98a" opacity="0.85" />
            {/* figurehead at the bow */}
            <path d="M226 172 q22 -6 26 -16 q-2 14 -10 22 z" fill={c.accent} stroke={c.hull2} strokeWidth="1" />
            <text x="238" y="170" textAnchor="middle" fontSize="22">{c.figure}</text>

            {full && [216, 230, 242].map((x, i) => <circle key={x} className="bow-spray" cx={x} cy="206" r={4 - i * 0.5} fill="#ffffff" style={{ animationDelay: `${i * 0.45}s` }} />)}
          </>
        )}
      </g>

      {full && <>
        <ellipse className="glint" cx="70" cy="232" rx="10" ry="2" fill="#fff" />
        <ellipse className="glint" cx="190" cy="236" rx="14" ry="2.5" fill="#fff" style={{ animationDelay: "1.1s" }} />
      </>}
    </svg>
  );
}
