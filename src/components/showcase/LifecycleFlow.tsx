import { useEffect, useRef, useState } from 'react';
import { getRecipe } from '../../data/recipes';
import { computeBrewResult } from '../../simulation';
import type { MachineState, MachineStatus } from '../../simulation';
import { STRENGTH_LABEL, formatRatio } from './format';
import { Container, Pill } from './ui';

interface Step {
  status: MachineStatus;
  label: string;
  /** Left edge of the pill as a fraction of the content (Container) width, and its rail. */
  x: number;
  rail: 'top' | 'low';
}

/** Pills sit on the page's content grid: the first one lines up with the headings' left edge. */
const STEPS: readonly Step[] = [
  { status: 'off', label: 'Power on', x: 0, rail: 'top' },
  { status: 'warming', label: 'Warm-up & rinse', x: 0.21, rail: 'low' },
  { status: 'ready', label: 'One-touch select', x: 0.42, rail: 'low' },
  { status: 'brewing', label: 'Extraction', x: 0.63, rail: 'low' },
  { status: 'done', label: 'Your cup', x: 0.84, rail: 'low' },
];

const TOP_Y = 22;
const LOW_Y = 100;
const R = 18;
const ARC = (Math.PI * R) / 2;
/** Approximate width of the first pill, used to place the step-down between pill 1 and 2. */
const FIRST_PILL_W = 106;
/** The rail reaches a pill a little past its left edge (under the bolt glyph). */
const PILL_ANCHOR = 16;

interface Layout {
  /** Full-bleed rail width. */
  width: number;
  /** Content box (Container inner) offset and width inside the rail. */
  contentLeft: number;
  contentWidth: number;
}

/** Build the stepped rail in real pixels so dash lengths stay exact at any width. */
function railGeometry({ width, contentLeft, contentWidth }: Layout) {
  const pillX = STEPS.map((s) => contentLeft + s.x * contentWidth);
  const turnX = (pillX[0] + FIRST_PILL_W + pillX[1]) / 2;
  const path = `M0 ${TOP_Y} H${turnX - R} Q${turnX} ${TOP_Y} ${turnX} ${TOP_Y + R} V${LOW_Y - R} Q${turnX} ${LOW_Y} ${turnX + R} ${LOW_Y} H${width}`;
  const lowStart = turnX - R + 2 * ARC + (LOW_Y - TOP_Y - 2 * R);
  const total = lowStart + (width - turnX - R);
  const at = STEPS.map((s, i) => {
    const x = pillX[i] + PILL_ANCHOR;
    return (s.rail === 'top' ? x : lowStart + (x - turnX - R)) / total;
  });
  // Captions never run into the next pill's caption.
  const captionWidth = Math.min(216, (STEPS[1].x - STEPS[0].x) * contentWidth - 16);
  // The first (top-rail) caption must also stop before the rail steps down.
  const captionWidths = STEPS.map((_, i) => (i === 0 ? Math.min(captionWidth, turnX - R - pillX[0] - 8) : captionWidth));
  return { path, at, captionWidths };
}

/** How far (0..1) the blue rail reaches; it grows between pills while warming or brewing. */
function railProgress(state: MachineState, at: number[]): number {
  const i = STEPS.findIndex((s) => s.status === state.status);
  const here = at[i];
  const next = at[i + 1] ?? 1;
  if (state.status === 'warming' || state.status === 'brewing') return here + (next - here) * state.progress;
  return state.status === 'done' ? 1 : here;
}

/** Measure the full-bleed rail and the content box inside it. */
function useRailLayout() {
  const railRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout>({ width: 1200, contentLeft: 64, contentWidth: 1072 });
  useEffect(() => {
    const rail = railRef.current;
    const content = contentRef.current;
    if (!rail || !content) return;
    const measure = () => {
      const r = rail.getBoundingClientRect();
      const c = content.getBoundingClientRect();
      setLayout({ width: r.width, contentLeft: c.left - r.left, contentWidth: c.width });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(rail);
    ro.observe(content);
    measure();
    return () => ro.disconnect();
  }, []);
  return { railRef, contentRef, layout };
}

function captionLines(step: MachineStatus, state: MachineState): string[] {
  const planned = computeBrewResult(state.params);
  const recipe = getRecipe(state.params.recipeId);
  switch (step) {
    case 'off':
      return ['Tap the power key', 'Display wakes up', '3.5" full-touch TFT'];
    case 'warming':
      return ['Thermoblock heating', 'Auto-rinse · 40 ml', 'Spouts primed'];
    case 'ready':
      return ['10 one-touch recipes', 'Aroma 1–5 · 7–14 g', 'Milk · 3 foam levels'];
    case 'brewing': {
      const brew = state.activeBrew ?? planned;
      return [
        `Recipe: ${getRecipe(brew.recipeId).name}`,
        brew.coffeeG ? `${brew.coffeeG} g · ${brew.waterMl} ml` : `${brew.waterMl} ml hot water`,
        state.status === 'brewing' ? `${Math.round(state.progress * 100)}% poured` : `Ratio ${formatRatio(brew.ratio)}`,
      ];
    }
    case 'done': {
      const r = state.lastResult;
      if (!r) return ['Awaiting first cup', `Next: ${recipe.name}`, 'Strength · ratio · notes'];
      return [`${getRecipe(r.recipeId).name} served`, `${STRENGTH_LABEL[r.strength]} · ${formatRatio(r.ratio)}`, r.tasteNotes[0]];
    }
  }
}

/** The reference's stepped "agent workflow" rail, wired to the live machine lifecycle. */
export function LifecycleFlow({ state }: { state: MachineState }) {
  const activeIndex = STEPS.findIndex((s) => s.status === state.status);
  const { railRef, contentRef, layout } = useRailLayout();
  const { path, at, captionWidths } = railGeometry(layout);
  const progress = railProgress(state, at);
  const swatch = state.status === 'done' ? state.lastResult?.liquidColor : undefined;

  return (
    <div aria-label="Machine lifecycle" role="group">
      {/* desktop rail: full-bleed line, pills on the content grid */}
      <div ref={railRef} className="relative hidden h-[232px] lg:block">
        <svg
          viewBox={`0 0 ${layout.width} 120`}
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[120px] w-full overflow-visible"
        >
          <path d={path} fill="none" stroke="#c3c2b2" strokeWidth="1.5" />
          <path
            d={path}
            fill="none"
            stroke="#0b4fff"
            strokeWidth="2"
            pathLength={1}
            strokeDasharray={`${progress} 2`}
            style={{ transition: 'stroke-dasharray 0.45s ease' }}
          />
        </svg>

        <Container className="relative h-full">
        <div ref={contentRef} className="relative h-full">
        {STEPS.map((step, i) => {
          const y = step.rail === 'top' ? TOP_Y : LOW_Y;
          const active = i === activeIndex;
          const reached = i <= activeIndex;
          return (
            <div key={step.status} className="absolute" style={{ left: `${step.x * 100}%`, top: y }}>
              <div className="-translate-y-1/2">
                <Pill active={active} className={reached ? '' : 'opacity-70'}>
                  {step.label}
                </Pill>
              </div>
              <ul
                aria-hidden={!active}
                style={{ width: captionWidths[i] }}
                className={`absolute top-7 left-0 space-y-1 font-mono text-[11px] leading-[1.35] tracking-[0.05em] text-ink-soft uppercase transition-[filter,opacity] duration-500 ${
                  active ? 'opacity-100 blur-0' : 'opacity-35 blur-[2.5px]'
                }`}
              >
                {captionLines(step.status, state).map((line, n) => (
                  <li key={n} className="flex items-center gap-2">
                    <span className={`size-1.5 rounded-full ${active ? 'bg-brand' : 'bg-oat-line'}`} />
                    {line}
                  </li>
                ))}
                {step.status === 'done' && swatch && (
                  <li className="pt-2">
                    <span
                      className="block h-10 w-24 rounded-md shadow-[0_10px_24px_-12px_rgb(0_0_0/0.6)]"
                      style={{ background: `linear-gradient(135deg, ${swatch}, #120a06)` }}
                    />
                  </li>
                )}
              </ul>
            </div>
          );
        })}
        </div>
        </Container>
      </div>

      {/* mobile: compact pill row */}
      <ol className="flex gap-2 overflow-x-auto px-5 pb-2 sm:px-8 [scrollbar-width:none] lg:hidden">
        {STEPS.map((step, i) => (
          <li key={step.status} className="shrink-0">
            <Pill active={i === activeIndex} className={i <= activeIndex ? '' : 'opacity-60'}>
              {step.label}
            </Pill>
          </li>
        ))}
      </ol>
    </div>
  );
}
