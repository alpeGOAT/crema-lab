import { getRecipe } from '../../data/recipes';
import type { CoffeeMachineApi } from '../../hooks/useCoffeeMachine';
import { RATIO_STRONGEST, RATIO_WEAKEST, computeBrewResult } from '../../simulation';
import type { BrewResult } from '../../simulation';
import { FOAM_LABEL, STRENGTH_LABEL, formatRatio } from './format';
import { ResourcePanel } from './ResourcePanel';
import { RevealHeading } from './RevealHeading';
import { Container, Pill } from './ui';

/** Top-down view of the finished cup — crema ring and colour come straight from the result. */
function CupTopDown({ result }: { result: BrewResult | null }) {
  const liquid = result?.liquidColor ?? '#2b2c2f';
  // From above you see the crema (black coffee) or the foam layer (milk drinks).
  const foamTop = result?.foam ? result.layers[result.layers.length - 1] : null;
  const crema = foamTop?.color ?? result?.cremaColor ?? liquid;
  const cremaStop = foamTop
    ? 0.35 + foamTop.ratio * 1.4
    : result
      ? 0.55 + (1 - result.cremaThickness) * 0.4
      : 1;
  return (
    <svg viewBox="0 0 240 240" aria-hidden="true" className="h-auto w-[62%] max-w-[260px] drop-shadow-[0_30px_40px_rgb(0_0_0/0.45)]">
      <defs>
        <radialGradient id="ctd-liquid" cx="0.45" cy="0.42" r="0.6">
          <stop offset="0" stopColor={result ? crema : '#3a3b3f'} />
          <stop offset={cremaStop} stopColor={result ? crema : '#2b2c2f'} stopOpacity={result?.cremaColor ? 0.85 : 1} />
          <stop offset="1" stopColor={liquid} />
        </radialGradient>
      </defs>
      <circle cx="120" cy="120" r="116" fill="#f2f0e6" opacity="0.14" />
      <circle cx="120" cy="120" r="84" fill="#f5f3ea" />
      <circle cx="120" cy="120" r="72" fill="url(#ctd-liquid)" />
      {result?.cremaColor && (
        <path
          d="M86 112c12-20 44-24 62-6M96 136c16 10 36 8 48-6"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.18"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}
      <path d="M204 120a14 14 0 0 1 22 0" fill="none" stroke="#f5f3ea" strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}

function ResultCard({ machine, onGoToMachine }: { machine: CoffeeMachineApi; onGoToMachine: () => void }) {
  const result = machine.state.lastResult;
  const name = result ? getRecipe(result.recipeId).name : 'No cup yet';
  const background = result
    ? `radial-gradient(120% 70% at 50% 0%, ${result.liquidColor} 0%, #160c07 62%, #0e0907 100%)`
    : 'radial-gradient(120% 70% at 50% 0%, #3a3b3f 0%, #161719 65%)';

  return (
    <article
      aria-label="Latest brew"
      className="flex min-h-[560px] flex-col overflow-hidden rounded-[10px] text-white shadow-[0_40px_80px_-30px_rgb(35_35_35/0.55)] transition-[background] duration-700"
      style={{ background }}
    >
      <div className="flex flex-1 items-center justify-center p-8 pt-12">
        <CupTopDown result={result} />
      </div>
      <div className="space-y-5 p-7 sm:p-8">
        <div>
          <p className="font-mono text-[11px] tracking-[0.12em] text-white/55 uppercase">
            {result ? 'Latest brew' : 'Brew report'}
          </p>
          <h3 className="mt-2 text-[2.4rem] leading-none font-medium tracking-[-0.035em]">{name}</h3>
          <p className="mt-3 max-w-sm text-[15px] leading-[1.35] text-white/80">
            {result
              ? `${STRENGTH_LABEL[result.strength]} profile, ${result.tasteNotes.join(', ').toLowerCase()}.`
              : 'Brew something on the machine and its strength, ratio and tasting notes land here.'}
          </p>
        </div>
        {result && (
          <dl className="grid grid-cols-4 gap-3 border-t border-white/15 pt-4">
            {(result.foam
              ? [
                  ['Coffee', `${result.coffeeG} g`],
                  ['Shot', `${result.waterMl} ml`],
                  ['Milk', `${result.milkMl} ml`],
                  ['Foam', FOAM_LABEL[result.foam].replace(' foam', '')],
                ]
              : [
                  ['Coffee', result.coffeeG ? `${result.coffeeG} g` : '—'],
                  ['Water', `${result.waterMl} ml`],
                  ['Ratio', formatRatio(result.ratio)],
                  ['Temp', `${result.temperatureC}°C`],
                ]
            ).map(([k, v]) => (
              <div key={k}>
                <dt className="font-mono text-[10px] tracking-[0.1em] text-white/50 uppercase">{k}</dt>
                <dd className="mt-1 text-[16px]">{v}</dd>
              </div>
            ))}
          </dl>
        )}
        <button
          type="button"
          onClick={onGoToMachine}
          className="rounded-[6px] bg-white/12 px-4 py-2.5 text-[16px] backdrop-blur transition-colors hover:bg-white/22"
        >
          {result ? 'Brew another' : 'Go to the machine'}
        </button>
      </div>
    </article>
  );
}

const MARKERS = [
  { label: 'Espresso', ratio: 4 },
  { label: 'Coffee', ratio: 12 },
  { label: 'Long', ratio: 18 },
];

function RatioScale({ machine }: { machine: CoffeeMachineApi }) {
  const planned = computeBrewResult(machine.state.params);
  const span = RATIO_WEAKEST - RATIO_STRONGEST;
  const pos = (r: number) => `${((Math.min(Math.max(r, RATIO_STRONGEST), RATIO_WEAKEST) - RATIO_STRONGEST) / span) * 100}%`;

  return (
    <div className="rounded-[10px] border border-oat-line p-6">
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-mono text-[11px] tracking-[0.1em] text-muted uppercase">Ratio model · live</p>
        <p className="text-[15px]">
          {planned.ratio === null
            ? 'Hot water — no coffee'
            : planned.milkMl > 0
              ? `Shot ${formatRatio(planned.ratio)} + ${planned.milkMl} ml milk → ${STRENGTH_LABEL[planned.strength]}`
              : `${formatRatio(planned.ratio)} → ${STRENGTH_LABEL[planned.strength]}`}
        </p>
      </div>
      <div className="relative mt-8 mb-7">
        <div className="h-2.5 rounded-full bg-[linear-gradient(90deg,#24130a,#6b3f1f_45%,#c48e57)]" />
        {MARKERS.map((m) => (
          <span
            key={m.label}
            className="absolute top-4 -translate-x-1/2 font-mono text-[10px] tracking-[0.06em] text-muted uppercase"
            style={{ left: pos(m.ratio) }}
          >
            {m.label}
          </span>
        ))}
        {planned.ratio !== null && (
          <span
            aria-hidden="true"
            className="absolute -top-[7px] size-6 -translate-x-1/2 rounded-full border-[3px] border-oat bg-brand shadow-md transition-[left] duration-300"
            style={{ left: pos(planned.ratio) }}
          />
        )}
      </div>
      <div className="flex justify-between font-mono text-[10px] text-muted">
        <span>1:{RATIO_STRONGEST} · intense</span>
        <span>mild · 1:{RATIO_WEAKEST}</span>
      </div>
    </div>
  );
}

export function BrewReport({ machine, onGoToMachine }: { machine: CoffeeMachineApi; onGoToMachine: () => void }) {
  return (
    <section id="report" aria-labelledby="report-title" className="scroll-mt-20 border-t border-oat-line">
      <Container className="grid gap-12 py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20 lg:py-28">
        <div className="flex flex-col gap-8">
          <div>
            <Pill>Brew report</Pill>
            <RevealHeading
              id="report-title"
              lines={['Every cup,', 'explained']}
              className="mt-6 text-[clamp(2.4rem,4.8vw,4.5rem)] leading-[0.95] font-medium tracking-[-0.04em]"
            />
            <p className="mt-6 max-w-[30rem] text-[1.125rem] leading-[1.4] text-ink-soft">
              Strength, colour and crema all come from one transparent number: the water-to-coffee ratio, softened by milk and nudged by
              brew temperature. Change a setting on the machine and the scale moves with it.
            </p>
          </div>
          <RatioScale machine={machine} />
          <ResourcePanel machine={machine} />
        </div>
        <ResultCard machine={machine} onGoToMachine={onGoToMachine} />
      </Container>
    </section>
  );
}
