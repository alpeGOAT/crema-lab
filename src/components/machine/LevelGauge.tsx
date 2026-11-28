interface LevelGaugeProps {
  box: { x: number; y: number; w: number; h: number };
  /** 0..1 */
  level: number;
  fill: string;
  label: string;
  low: boolean;
  highlighted: boolean;
}

/** Vertical glass window used for the water tank and bean hopper. */
export function LevelGauge({ box, level, fill, label, low, highlighted }: LevelGaugeProps) {
  const { x, y, w, h } = box;
  const inner = h - 6;
  const levelH = Math.max(0, Math.min(1, level)) * inner;
  const ticks = [0.25, 0.5, 0.75];

  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={w / 2} fill="#0b0b0c" stroke="#fff" strokeOpacity="0.14" />
      <rect
        x={x + 3}
        y={y + 3 + inner - levelH}
        width={w - 6}
        height={levelH}
        rx={(w - 6) / 2}
        fill={fill}
        style={{ transition: 'y .6s ease, height .6s ease' }}
      />
      {ticks.map((t) => (
        <line
          key={t}
          x1={x + 4}
          x2={x + 9}
          y1={y + 3 + inner * (1 - t)}
          y2={y + 3 + inner * (1 - t)}
          stroke="#fff"
          strokeOpacity="0.35"
        />
      ))}
      <rect x={x + 4} y={y + 8} width="2.5" height={h * 0.45} rx="1.25" fill="#fff" opacity="0.12" />
      <text
        x={x + w / 2}
        y={y - 7}
        textAnchor="middle"
        fill={low ? '#fa6838' : '#fff'}
        fillOpacity={low ? 1 : 0.4}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="7.5"
        letterSpacing="1"
      >
        {label}
      </text>
      {highlighted && (
        <rect
          className="hl-ring"
          x={x - 6}
          y={y - 20}
          width={w + 12}
          height={h + 26}
          rx="14"
          fill="none"
          stroke="#0b4fff"
          strokeWidth="3"
        />
      )}
    </g>
  );
}
