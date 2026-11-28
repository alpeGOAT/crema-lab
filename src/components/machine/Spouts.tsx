import { SPOUT_TIPS } from './geometry';

export type PourKind = 'coffee' | 'water' | 'rinse' | null;

interface SpoutsProps {
  pour: PourKind;
  streamEndY: number;
  coffeeColor: string;
  highlighted: boolean;
}

const WATER_STREAM = '#cfe3ef';

/** Chrome dispensing head with dual coffee spouts and animated pour streams. */
export function Spouts({ pour, streamEndY, coffeeColor, highlighted }: SpoutsProps) {
  const { left, right, center, y } = SPOUT_TIPS;
  const dual = pour === 'coffee' || pour === 'rinse';
  const color = pour === 'coffee' ? coffeeColor : WATER_STREAM;
  const width = pour === 'coffee' ? 3.2 : 2.4;

  return (
    <g>
      {/* dispensing head */}
      <rect x="168" y="294" width="84" height="48" rx="8" fill="url(#mb-metal)" />
      <rect x="168" y="294" width="84" height="14" fill="#000" opacity="0.18" />
      <rect x="176" y="326" width="68" height="3" rx="1.5" fill="#000" opacity="0.2" />
      {/* nozzles */}
      <path d={`M${left - 6} 342 h12 l-2 12 h-8 z`} fill="#3a3c40" />
      <path d={`M${right - 6} 342 h12 l-2 12 h-8 z`} fill="#3a3c40" />
      <rect x={center - 2.5} y="342" width="5" height="6" rx="1" fill="#2a2b2e" />

      {pour && dual && (
        <>
          <line className="stream" x1={left} x2={left} y1={y} y2={streamEndY} stroke={color} strokeWidth={width} strokeLinecap="round" />
          <line className="stream" x1={right} x2={right} y1={y} y2={streamEndY} stroke={color} strokeWidth={width} strokeLinecap="round" />
        </>
      )}
      {pour === 'water' && (
        <line className="stream" x1={center} x2={center} y1={348} y2={streamEndY} stroke={color} strokeWidth="3" strokeLinecap="round" />
      )}

      {highlighted && (
        <rect className="hl-ring" x="158" y="286" width="104" height="78" rx="14" fill="none" stroke="#0b4fff" strokeWidth="3" />
      )}
    </g>
  );
}
