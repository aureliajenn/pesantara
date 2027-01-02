// A chat bubble, an order note, and a parcel.
export function SummaryArt({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 2 426 248"
      preserveAspectRatio="xMaxYMid meet"
    >
      <defs>
        <linearGradient id="summary-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e6ebf5" />
        </linearGradient>
        <linearGradient id="summary-bubble" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5e93e5" />
          <stop offset="1" stopColor="#2062c7" />
        </linearGradient>
        <linearGradient id="summary-box" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f6fc" />
          <stop offset="1" stopColor="#cfd9ea" />
        </linearGradient>
        <filter id="summary-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="8" stdDeviation="9" floodColor="#173a7a" floodOpacity=".18" />
        </filter>
      </defs>
      <g transform="rotate(5 262 118)" filter="url(#summary-shadow)">
        <rect x="196" y="24" width="132" height="186" rx="16" fill="url(#summary-paper)" />
        <rect x="214" y="44" width="52" height="8" rx="4" fill="#7f9cc9" />
        <g fill="#cdd8ea">
          <rect x="214" y="70" width="62" height="7" rx="3.5" />
          <rect x="292" y="70" width="18" height="7" rx="3.5" />
          <rect x="214" y="90" width="48" height="7" rx="3.5" />
          <rect x="292" y="90" width="18" height="7" rx="3.5" />
          <rect x="214" y="110" width="56" height="7" rx="3.5" />
          <rect x="292" y="110" width="18" height="7" rx="3.5" />
        </g>
        <path d="M214 132h96" stroke="#cdd8ea" strokeWidth="1.5" strokeDasharray="4 4" />
        <rect x="214" y="146" width="34" height="8" rx="4" fill="#7f9cc9" />
        <rect x="276" y="146" width="34" height="8" rx="4" fill="#2f6fd6" />
      </g>
      <g filter="url(#summary-shadow)">
        <path
          d="M112 52h92a20 20 0 0 1 20 20v30a20 20 0 0 1-20 20h-66l-22 18c-3 2-6 1-6-3v-15.2a20 20 0 0 1-18-19.800V72a20 20 0 0 1 20-20z"
          fill="url(#summary-bubble)"
        />
        <rect x="112" y="74" width="86" height="8" rx="4" fill="#fff" fillOpacity=".92" />
        <rect x="112" y="92" width="58" height="8" rx="4" fill="#fff" fillOpacity=".6" />
      </g>
      <g filter="url(#summary-shadow)">
        <path d="M292 146l54-20 54 20-54 20z" fill="#ffffff" />
        <path d="M292 146l54 20v62l-54-20z" fill="url(#summary-box)" />
        <path d="M400 146l-54 20v62l54-20z" fill="#bccae1" />
        <path d="M314 137.8l54 20v18l10-3.7v-18l-54-20z" fill="#3f7bdc" />
      </g>
      <g filter="url(#summary-shadow)">
        <circle cx="200" cy="188" r="21" fill="#ffffff" />
        <path
          d="M191 188.5l6.500 6.500 12-13"
          fill="none"
          stroke="#2f6fd6"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
