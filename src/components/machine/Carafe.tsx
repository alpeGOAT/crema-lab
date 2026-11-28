import type { FoamLevel } from '../../simulation';
import { MILK_COLOR } from '../../simulation';
import { CARAFE, MILK_SPOUT } from './geometry';

interface CarafeProps {
  attached: boolean;
  /** 0..1 milk left in the carafe */
  level: number;
  foam: FoamLevel;
  pouring: boolean;
  streamEndY: number;
  highlighted: boolean;
}

/** Dial pointer angle for each foam setting on the carafe lid. */
const DIAL_ANGLE: Record<FoamLevel, number> = { dense: -50, creamy: 0, light: 50 };

/**
 * LatteCrema Hot milk carafe: glass jug with milk level, foam dial on the lid and a
 * milk tube that reaches over the cup. When detached only the connector port remains.
 */
export function Carafe({ attached, level, foam, pouring, streamEndY, highlighted }: CarafeProps) {
  const { x, w, top, bottom, lidH } = CARAFE;
  const bodyTop = top + lidH;
  const inner = bottom - bodyTop - 6;
  const milkH = Math.max(0, Math.min(1, level)) * inner;
  const cx = x + w / 2;
  const dialY = top + lidH / 2;

  return (
    <g>
      {/* connector port on the bay wall */}
      <rect x="82" y={dialY - 6} width="6" height="12" rx="2" fill="#2a2b2e" stroke="#fff" strokeOpacity="0.12" />

      {attached && (
        <>
          {/* glass jug */}
          <path
            d={`M${x + 3} ${bodyTop} L${x + 7} ${bottom - 4} Q${x + 7} ${bottom} ${x + 11} ${bottom} H${x + w - 11} Q${x + w - 7} ${bottom} ${x + w - 7} ${bottom - 4} L${x + w - 3} ${bodyTop} Z`}
            fill="#fff"
            fillOpacity="0.08"
            stroke="#fff"
            strokeOpacity="0.5"
            strokeWidth="1.4"
          />
          <rect
            x={x + 9}
            y={bottom - 3 - milkH}
            width={w - 18}
            height={milkH}
            rx="3"
            fill={MILK_COLOR}
            opacity="0.92"
            style={{ transition: 'y .6s ease, height .6s ease' }}
          />
          <line x1={x + 11} y1={bodyTop + 8} x2={x + 13} y2={bottom - 12} stroke="#fff" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />

          {/* lid with foam dial */}
          <rect x={x} y={top} width={w} height={lidH} rx="6" fill="#26272a" stroke="#fff" strokeOpacity="0.1" />
          <circle cx={cx} cy={dialY} r="7.5" fill="url(#mb-metal)" />
          <line
            x1={cx}
            y1={dialY}
            x2={cx}
            y2={dialY - 6}
            stroke="#1b1c1e"
            strokeWidth="2"
            strokeLinecap="round"
            transform={`rotate(${DIAL_ANGLE[foam]} ${cx} ${dialY})`}
            style={{ transition: 'transform .3s ease' }}
          />
          {(['dense', 'creamy', 'light'] as const).map((f) => (
            <circle
              key={f}
              cx={cx + Math.sin((DIAL_ANGLE[f] * Math.PI) / 180) * 11}
              cy={dialY - Math.cos((DIAL_ANGLE[f] * Math.PI) / 180) * 11}
              r="1.4"
              fill={f === foam ? '#fa6838' : '#fff'}
              fillOpacity={f === foam ? 1 : 0.35}
            />
          ))}

          {/* milk tube to the spout over the cup */}
          <path
            d={`M${x + w - 6} ${top + 4} C${x + w + 16} ${top - 18} ${MILK_SPOUT.x - 30} ${MILK_SPOUT.y - 4} ${MILK_SPOUT.x - 5} ${MILK_SPOUT.y - 4}`}
            fill="none"
            stroke="#d9dadd"
            strokeOpacity="0.85"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <rect x={MILK_SPOUT.x - 6} y={MILK_SPOUT.y - 8} width="12" height="9" rx="2" fill="url(#mb-metal)" />

          {pouring && (
            <line
              className="stream"
              x1={MILK_SPOUT.x}
              x2={MILK_SPOUT.x}
              y1={MILK_SPOUT.y + 1}
              y2={streamEndY}
              stroke={MILK_COLOR}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
          )}
        </>
      )}

      {highlighted && (
        <rect
          className="hl-ring"
          x={x - 8}
          y={top - 26}
          width={attached ? MILK_SPOUT.x - x + 18 : w + 16}
          height={bottom - top + 34}
          rx="14"
          fill="none"
          stroke="#0b4fff"
          strokeWidth="3"
        />
      )}
    </g>
  );
}
