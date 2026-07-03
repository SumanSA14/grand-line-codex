import type { IslandCard } from "../types";

// Picks a scene archetype from an island's name/climate/region.
function sceneKey(i: IslandCard): string {
  const s = `${i.name} ${i.climate_or_type}`.toLowerCase();
  if (/desert|sand/.test(s)) return "desert";
  if (/winter|snow|drum/.test(s)) return "winter";
  if (i.region === "Sky" || /sky|cloud|weatheria/.test(s)) return "sky";
  if (/water 7|city of water|venice/.test(s)) return "city";
  if (/restaurant|baratie/.test(s)) return "restaurant";
  if (/fire|ice|punk hazard/.test(s)) return "fireice";
  if (/wano|samurai|onigashima/.test(s)) return "wano";
  if (/fish-man|undersea|mermaid|10,?000/.test(s)) return "undersea";
  if (/cake|confection|totto/.test(s)) return "cake";
  if (/marine|headquarters|fortress|holy|mary geoise/.test(s)) return "fortress";
  if (/prehistoric|dinosaur|little garden|jungle/.test(s)) return "prehistoric";
  if (/ghost|thriller|florian|gloomy|ruined/.test(s)) return "ghost";
  if (/future|egghead|lab/.test(s)) return "future";
  if (/laugh tale|final/.test(s)) return "final";
  if (/prison|impel/.test(s)) return "fortress";
  if (/elephant|zou/.test(s)) return "isle";
  return "isle";
}

const LIT = "#ffd98a";

export function IslandScene({ island }: { island: IslandCard }) {
  const k = sceneKey(island);
  return (
    <svg viewBox="0 0 400 230" preserveAspectRatio="xMidYMax meet" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e7c184" /><stop offset="1" stopColor="#b98a45" /></linearGradient>
        <linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3fbff" /><stop offset="1" stopColor="#b9d2e6" /></linearGradient>
        <linearGradient id="grn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f7a52" /><stop offset="1" stopColor="#234a33" /></linearGradient>
        <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9b3c0" /><stop offset="1" stopColor="#6f7c8c" /></linearGradient>
        <linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0e5d78" /><stop offset="1" stopColor="#06283a" /></linearGradient>
      </defs>
      {scene(k)}
    </svg>
  );
}

function lights(xs: number[], y: number, c = LIT) {
  return xs.map((x, i) => <rect key={i} x={x} y={y} width="3.5" height="3.5" rx="0.5" fill={c} opacity="0.95" />);
}

function scene(k: string) {
  switch (k) {
    case "desert":
      return (<g>
        <circle cx="320" cy="58" r="40" fill="#ffe6ab" opacity="0.7" />
        <path d="M0 210 Q120 160 230 200 T400 188 V230 H0 Z" fill="url(#warm)" />
        <path d="M120 210 L168 120 L216 210 Z" fill="#c79a52" /><path d="M168 120 L216 210 L186 210 Z" fill="#a97e3c" />
        <path d="M210 210 L260 96 L310 210 Z" fill="#caa05a" /><path d="M260 96 L310 210 L278 210 Z" fill="#a87f3e" />
        <g stroke="#2f5d3a" strokeWidth="3"><line x1="56" y1="210" x2="50" y2="176" /><path d="M50 176 q-14 -6 -22 4 M50 176 q14 -6 22 4 M50 176 q-4 -14 -2 -22" fill="none" /></g>
        {lights([158, 182, 252, 276], 188)}
      </g>);
    case "winter":
      return (<g>
        <path d="M0 210 L80 80 L150 160 L210 70 L300 210 Z" fill="url(#snow)" />
        <path d="M60 108 L80 80 L100 108 Z" fill="#fff" /><path d="M188 96 L210 70 L232 96 Z" fill="#fff" />
        <rect x="250" y="150" width="64" height="60" fill="#8aa0b4" /><path d="M250 150 L282 116 L314 150 Z" fill="#6f8597" />
        <rect x="272" y="170" width="20" height="40" fill="#3a4e5e" />
        <g fill="#2f5d4a"><path d="M330 210 l10 -34 l10 34 Z" /><path d="M334 196 l6 -22 l6 22 Z" /></g>
        {lights([260, 300], 162, "#bfe6ff")}
      </g>);
    case "sky":
      return (<g>
        <ellipse cx="120" cy="180" rx="130" ry="30" fill="#e8f4ff" /><ellipse cx="300" cy="158" rx="120" ry="26" fill="#d4ecfb" />
        <path d="M268 158 L292 92 L316 158 Z" fill="#cfe6f5" /><circle cx="292" cy="88" r="10" fill={LIT} />
        <rect x="92" y="126" width="16" height="56" fill="#cfe6f5" /><rect x="144" y="138" width="16" height="44" fill="#cfe6f5" />
        <circle cx="100" cy="120" r="9" fill="#f3c34e" />
        <ellipse cx="350" cy="120" rx="34" ry="12" fill="#fff" opacity="0.8" /><ellipse cx="60" cy="100" rx="30" ry="10" fill="#fff" opacity="0.7" />
      </g>);
    case "city":
      return (<g>
        <path d="M0 210 H400 V230 H0 Z" fill="#3f8fb0" />
        {[24, 72, 124, 182, 238, 296, 348].map((x, i) => <rect key={i} x={x} y={130 - (i % 3) * 24} width="42" height="100" fill={i % 2 ? "#b9a07a" : "#9c8463"} />)}
        <path d="M120 210 q40 -46 84 0" fill="none" stroke="#cdb78d" strokeWidth="9" />
        <path d="M250 210 q34 -40 70 0" fill="none" stroke="#cdb78d" strokeWidth="8" />
        {lights([34, 44, 84, 138, 196, 252, 310, 360], 150)}
      </g>);
    case "restaurant":
      return (<g>
        <path d="M0 210 H400 V230 H0 Z" fill="#2f86b8" />
        <path d="M110 205 Q80 130 160 118 Q270 108 312 165 Q322 200 286 205 Z" fill="#d4884a" stroke="#a45f2c" strokeWidth="3" />
        <path d="M312 165 l36 -16 l-8 34 Z" fill="#d4884a" /><circle cx="186" cy="150" r="9" fill="#bfe3ff" />
        <rect x="150" y="92" width="40" height="28" rx="4" fill="#e23b2e" /><text x="170" y="112" textAnchor="middle" fontSize="16">🍴</text>
        {lights([214, 244, 274], 162)}
      </g>);
    case "fireice":
      return (<g>
        <path d="M0 210 L78 88 L150 210 Z" fill="#7c2a1f" /><path d="M40 210 L78 88 L112 210 Z" fill="#ff6a3a" opacity="0.85" />
        <circle cx="78" cy="84" r="10" fill="#ffd166" />
        <path d="M252 210 L330 96 L400 210 Z" fill="#4a7da0" /><path d="M296 210 L330 96 L362 210 Z" fill="#dff2ff" opacity="0.9" />
        <path d="M330 96 l-8 22 l8 -6 l8 6 Z" fill="#fff" />
      </g>);
    case "wano":
      return (<g>
        <path d="M30 210 L150 56 L270 210 Z" fill="url(#grn)" /><path d="M120 92 L150 56 L180 92 Z" fill="#eef7ff" />
        <rect x="246" y="118" width="72" height="92" fill="#7a2f24" />
        <path d="M238 118 L282 92 L326 118 Z" fill="#b23a2e" /><path d="M244 92 L282 70 L320 92 Z" fill="#b23a2e" /><path d="M250 70 L282 52 L314 70 Z" fill="#b23a2e" />
        <g stroke="#c23226" strokeWidth="7"><line x1="60" y1="210" x2="60" y2="150" /><line x1="104" y1="210" x2="104" y2="150" /><line x1="54" y1="158" x2="110" y2="158" /></g>
        {[40, 90, 200, 340].map((x, i) => <circle key={i} cx={x} cy={70 + (i % 3) * 18} r="4" fill="#ffc0d8" opacity="0.85" />)}
        {lights([262, 296], 150)}
      </g>);
    case "undersea":
      return (<g>
        <rect x="0" y="0" width="400" height="230" fill="url(#deep)" opacity="0.45" />
        {[50, 120, 200, 280, 350].map((x, i) => <circle key={i} cx={x} cy={50 + (i % 3) * 32} r={4 + (i % 3)} fill="#bfe3ff" opacity="0.55" />)}
        <ellipse cx="200" cy="214" rx="170" ry="40" fill="#0e5d78" />
        <path d="M150 210 Q200 120 250 210 Z" fill="#0a4a60" />
        <circle cx="200" cy="150" r="26" fill="#0a4a60" /><circle cx="200" cy="150" r="12" fill={LIT} opacity="0.7" />
        <g fill="#e0708f"><path d="M84 210 q8 -42 24 0 Z" /><path d="M300 210 q10 -36 22 0 Z" /></g>
        <g fill="#f0a24a"><path d="M120 210 q6 -28 18 0 Z" /><path d="M270 210 q6 -26 16 0 Z" /></g>
      </g>);
    case "cake":
      return (<g>
        <ellipse cx="200" cy="216" rx="150" ry="26" fill="#caa0c0" />
        <rect x="116" y="156" width="168" height="58" rx="12" fill="#e98abf" /><rect x="116" y="156" width="168" height="10" fill="#fff" opacity="0.6" />
        <rect x="140" y="116" width="120" height="44" rx="12" fill="#f4b9d3" /><rect x="140" y="116" width="120" height="8" fill="#fff" opacity="0.6" />
        <rect x="162" y="84" width="76" height="36" rx="12" fill="#ffd9e7" />
        <circle cx="200" cy="78" r="9" fill="#e23b2e" />
        {[150, 200, 250].map((x) => <circle key={x} cx={x} cy="200" r="6" fill="#fff3b0" />)}
      </g>);
    case "fortress":
      return (<g>
        <rect x="14" y="150" width="372" height="64" fill="url(#stone)" />
        {[26, 86, 146, 206, 266, 326].map((x) => <rect key={x} x={x} y="136" width="22" height="18" fill="#8a93a0" />)}
        <rect x="150" y="92" width="100" height="64" fill="url(#stone)" /><path d="M150 92 L200 64 L250 92 Z" fill="#3f6f9c" />
        <line x1="200" y1="64" x2="200" y2="40" stroke="#cdb78d" strokeWidth="2.5" /><path d="M200 42 l26 7 l-26 9 Z" fill="#e23b2e" />
        {lights([60, 120, 180, 240, 300], 168, "#bfe3ff")}
      </g>);
    case "prehistoric":
      return (<g>
        <path d="M0 210 L80 104 L160 210 Z" fill="#5a4a32" /><path d="M44 210 L80 104 L114 210 Z" fill="#ff6a3a" opacity="0.7" /><circle cx="80" cy="100" r="8" fill="#ffd166" />
        <path d="M250 210 q12 -98 34 -128 q16 32 12 128 Z" fill="url(#grn)" /><circle cx="288" cy="78" r="11" fill="#2f5d3a" />
        <g fill="#2f5d3a"><path d="M150 210 q-8 -54 20 -64 q10 12 8 64 Z" /><path d="M360 210 q-6 -44 16 -52 q8 10 6 52 Z" /></g>
      </g>);
    case "ghost":
      return (<g>
        <circle cx="322" cy="58" r="30" fill="#e6eefb" opacity="0.6" />
        <rect x="118" y="118" width="124" height="92" fill="#3a3550" />
        <path d="M108 118 L150 76 L192 118 Z" fill="#2e2a44" /><path d="M192 118 L232 80 L252 118 Z" fill="#2e2a44" />
        {lights([140, 172, 212], 150, "#a98bff")}
        <g stroke="#2e2a44" strokeWidth="3" fill="none"><path d="M276 66 q8 -8 16 0 q8 -8 16 0" /><path d="M250 88 q6 -6 12 0 q6 -6 12 0" /></g>
      </g>);
    case "future":
      return (<g>
        <path d="M30 210 a86 64 0 0 1 172 0 Z" fill="#2a6e7e" /><path d="M30 210 a86 64 0 0 1 172 0 Z" fill="none" stroke="#56d6e0" strokeWidth="2" opacity="0.6" />
        <path d="M210 210 a66 50 0 0 1 132 0 Z" fill="#22535f" />
        <line x1="120" y1="146" x2="120" y2="98" stroke="#56d6e0" strokeWidth="2" /><circle cx="120" cy="96" r="5" fill="#56d6e0" />
        <line x1="276" y1="160" x2="276" y2="120" stroke="#56d6e0" strokeWidth="2" /><circle cx="276" cy="118" r="4" fill="#56d6e0" />
        {lights([80, 120, 160, 250, 296], 176, "#7ef0f8")}
      </g>);
    case "final":
      return (<g>
        <ellipse cx="200" cy="190" rx="130" ry="36" fill="#15384a" />
        <path d="M178 190 q22 -78 22 -100 q4 24 22 100 Z" fill="#0e2a38" />
        <g><circle cx="200" cy="80" r="26" fill={LIT} opacity="0.35" /><circle cx="200" cy="80" r="11" fill={LIT} opacity="0.9" />
          {[0,1,2,3,4,5].map((i)=>{const a=i*Math.PI/3;return <line key={i} x1={200} y1={80} x2={200+34*Math.cos(a)} y2={80+34*Math.sin(a)} stroke={LIT} strokeWidth="1.5" opacity="0.5" />})}</g>
      </g>);
    default: // isle / town
      return (<g>
        <path d="M0 210 Q90 158 190 192 Q290 158 400 196 V230 H0 Z" fill="url(#grn)" />
        <path d="M116 192 L150 134 L184 192 Z" fill="#2f5d3a" />
        <rect x="208" y="158" width="28" height="40" fill="#9c6b3f" /><path d="M204 158 L222 142 L240 158 Z" fill="#7a4f2c" />
        <rect x="248" y="166" width="24" height="32" fill="#a8754a" /><path d="M244 166 L260 150 L276 166 Z" fill="#7a4f2c" />
        <rect x="312" y="130" width="14" height="66" fill="#d9d2c2" /><rect x="312" y="130" width="14" height="10" fill="#e23b2e" /><circle cx="319" cy="126" r="8" fill={LIT} />
        <g stroke="#2f5d3a" strokeWidth="3"><line x1="70" y1="196" x2="64" y2="166" /><path d="M64 166 q-12 -4 -20 4 M64 166 q12 -4 20 4" fill="none" /></g>
        {lights([216, 254, 156], 174)}
      </g>);
  }
}
