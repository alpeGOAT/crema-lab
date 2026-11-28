import type { CupLayer, CupSize } from '../../simulation';
import { CUP_BOTTOM, CUP_CX, CUP_DIMENSIONS, liquidTopY } from './geometry';

interface CupProps {
  size: CupSize;
  /** 0..1 of the cup's usable height */
  fill: number;
  /** Liquid bands bottom → top (coffee, milk, foam); ratios sum to 1. */
  layers: CupLayer[];
  cremaColor: string | null;
  cremaThickness: number;
  steaming: boolean;
}

/** Glass cup so the liquid layers, crema/foam and fill level stay visible. */
export function Cup({ size, fill, layers, cremaColor, cremaThickness, steaming }: CupProps) {
  const { w, h } = CUP_DIMENSIONS[size];
  const top = CUP_BOTTOM - h;
  const half = w / 2;
  const base = w * 0.4;
  const outline = `M${CUP_CX - half} ${top} L${CUP_CX - base} ${CUP_BOTTOM - 7} Q${CUP_CX - base} ${CUP_BOTTOM} ${CUP_CX - base + 7} ${CUP_BOTTOM} H${CUP_CX + base - 7} Q${CUP_CX + base} ${CUP_BOTTOM} ${CUP_CX + base} ${CUP_BOTTOM - 7} L${CUP_CX + half} ${top} Z`;
  const surface = liquidTopY(size, fill);
  const liquidH = CUP_BOTTOM - surface;
  const cremaH = cremaColor && fill > 0.02 ? Math.max(1.5, cremaThickness * 9) : 0;

  // Stack layers from the bottom of the cup up to the current surface.
  let y = CUP_BOTTOM;
  const bands = layers.map((layer, i) => {
    const bandH = layer.ratio * liquidH;
    y -= bandH;
    return { key: i, color: layer.color, y, h: bandH + 0.5 };
  });

  return (
    <g>
      <defs>
        <clipPath id="cup-clip">
          <path d={outline} />
        </clipPath>
      </defs>

      {/* saucer */}
      <ellipse cx={CUP_CX} cy={CUP_BOTTOM + 1} rx={w * 0.72} ry="3.2" fill="#fff" opacity="0.22" />

      {/* liquid layers + crema */}
      <g clipPath="url(#cup-clip)">
        {fill > 0 && (
          <>
            {bands.map((b) => (
              <rect key={b.key} x={CUP_CX - half} y={b.y} width={w} height={b.h} fill={b.color} />
            ))}
            {cremaH > 0 && cremaColor && (
              <rect x={CUP_CX - half} y={surface} width={w} height={cremaH} fill={cremaColor} opacity="0.95" />
            )}
          </>
        )}
      </g>

      {/* glass */}
      <path d={outline} fill="#fff" fillOpacity="0.07" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.6" />
      <path
        d={`M${CUP_CX + half - 1} ${top + h * 0.22} C${CUP_CX + half + 20} ${top + h * 0.2} ${CUP_CX + half + 20} ${top + h * 0.72} ${CUP_CX + base + 2} ${top + h * 0.74}`}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.55"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1={CUP_CX - half + 6}
        y1={top + 6}
        x2={CUP_CX - base + 4}
        y2={CUP_BOTTOM - 10}
        stroke="#fff"
        strokeOpacity="0.28"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {steaming && (
        <g fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2.4" strokeLinecap="round">
          {[-12, 0, 12].map((dx) => (
            <path
              key={dx}
              className="steam"
              d={`M${CUP_CX + dx} ${top - 6} c-5 -7 5 -12 0 -19 c-5 -7 5 -12 0 -19`}
            />
          ))}
        </g>
      )}
    </g>
  );
}
