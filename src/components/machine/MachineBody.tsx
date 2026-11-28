import type { MachineStatus } from '../../simulation';

interface MachineBodyProps {
  status: MachineStatus;
}

const GRILLE_SLOTS = Array.from({ length: 17 }, (_, i) => 84 + i * 15.5);

/** Static anthracite chassis, control bezel, dispensing bay and drip tray. */
export function MachineBody({ status }: MachineBodyProps) {
  const glowing = status === 'brewing' || status === 'done';
  return (
    <g>
      <defs>
        <linearGradient id="mb-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c2d30" />
          <stop offset="1" stopColor="#151618" />
        </linearGradient>
        <linearGradient id="mb-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.09" />
          <stop offset="0.1" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.9" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id="mb-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8c8f95" />
          <stop offset="0.45" stopColor="#e8e9ec" />
          <stop offset="0.55" stopColor="#cfd1d5" />
          <stop offset="1" stopColor="#7d8086" />
        </linearGradient>
        <linearGradient id="mb-bezel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141517" />
          <stop offset="1" stopColor="#070708" />
        </linearGradient>
        <linearGradient id="mb-bay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070708" />
          <stop offset="1" stopColor="#141517" />
        </linearGradient>
        <radialGradient id="mb-glow" cx="0.5" cy="0" r="0.8">
          <stop offset="0" stopColor="#fa6838" stopOpacity="0.32" />
          <stop offset="1" stopColor="#fa6838" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* floor shadow */}
      <ellipse cx="210" cy="598" rx="196" ry="13" fill="#232323" opacity="0.18" />

      {/* chassis */}
      <rect x="30" y="22" width="360" height="548" rx="30" fill="url(#mb-body)" />
      <rect x="30" y="22" width="360" height="548" rx="30" fill="url(#mb-sheen)" />
      <rect x="30.5" y="22.5" width="359" height="547" rx="29.5" fill="none" stroke="#fff" strokeOpacity="0.07" />

      {/* hopper lid on top */}
      <rect x="54" y="32" width="150" height="26" rx="10" fill="#202124" stroke="#fff" strokeOpacity="0.06" />
      <line x1="66" y1="45" x2="192" y2="45" stroke="#fff" strokeOpacity="0.05" strokeWidth="6" strokeLinecap="round" />
      <text
        x="222"
        y="49"
        fill="#fff"
        fillOpacity="0.38"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="9"
        letterSpacing="2.4"
      >
        BEAN·TO·CUP
      </text>

      {/* control bezel & trim */}
      <rect x="58" y="70" width="304" height="204" rx="20" fill="url(#mb-bezel)" stroke="#fff" strokeOpacity="0.08" />
      <rect x="58" y="282" width="304" height="3" rx="1.5" fill="url(#mb-metal)" opacity="0.75" />

      {/* dispensing bay */}
      <path d="M80 304 Q80 294 90 294 H330 Q340 294 340 304 V552 H80 Z" fill="url(#mb-bay)" />
      {glowing && (
        <path className="bay-glow" d="M80 304 Q80 294 90 294 H330 Q340 294 340 304 V552 H80 Z" fill="url(#mb-glow)" />
      )}

      {/* drip tray */}
      <rect x="60" y="544" width="300" height="34" rx="9" fill="#202124" />
      <rect x="72" y="541" width="276" height="9" rx="3" fill="url(#mb-metal)" />
      {GRILLE_SLOTS.map((x) => (
        <rect key={x} x={x} y="543" width="8" height="5" rx="1.5" fill="#2a2b2e" />
      ))}
      <rect x="60" y="570" width="300" height="2" fill="#000" opacity="0.25" />
    </g>
  );
}
