// An original, stylised "ONE PIECE" wordmark homage (Anton type + a straw hat),
// drawn from scratch — not a reproduction of the official logo artwork.
export function OnePieceLogo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 200" className={className} role="img" aria-label="One Piece">
      <defs>
        <linearGradient id="opRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff4b3a" />
          <stop offset="55%" stopColor="#e23b2e" />
          <stop offset="100%" stopColor="#b3261b" />
        </linearGradient>
        <linearGradient id="opStraw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6d77a" />
          <stop offset="100%" stopColor="#e0a52a" />
        </linearGradient>
      </defs>

      {/* straw hat tilted over the wordmark */}
      <g transform="translate(96 54) rotate(-12)">
        <ellipse cx="0" cy="14" rx="62" ry="20" fill="url(#opStraw)" stroke="#a9781a" strokeWidth="3" />
        <path d="M-34 14 a34 30 0 0 1 68 0 Z" fill="url(#opStraw)" stroke="#a9781a" strokeWidth="3" />
        <path d="M-34 11 q34 16 68 0" fill="none" stroke="#c0392b" strokeWidth="9" strokeLinecap="round" />
      </g>

      {/* word "ONE PIECE" — drawn 3 times for a chunky 3D look */}
      <g fontFamily="'Anton', sans-serif" fontSize="118" textAnchor="middle" letterSpacing="2">
        {/* extruded shadow */}
        <text x="284" y="158" fill="#5e120c">ONE PIECE</text>
        <text x="281" y="155" fill="#5e120c">ONE PIECE</text>
        {/* gold outline */}
        <text x="280" y="152" fill="none" stroke="#f6d77a" strokeWidth="9" strokeLinejoin="round">ONE PIECE</text>
        {/* red face */}
        <text x="280" y="152" fill="url(#opRed)" stroke="#7a1b12" strokeWidth="2">ONE PIECE</text>
      </g>
    </svg>
  );
}
