import type { HighlightTarget } from '../../../data/features';
import { getRecipe } from '../../../data/recipes';
import type { SettingsTab } from '../../../hooks/useCoffeeMachine';
import {
  AROMA_LEVELS,
  AROMA_TO_GRAMS,
  EXTRA_SHOT_WATER_ML,
  MILK_STEP_ML,
  WATER_STEP_ML,
  computeBrewResult,
} from '../../../simulation';
import type { BrewBlocker, BrewParams, FoamLevel, MachineAction } from '../../../simulation';
import { BLOCKER_FIX, ScreenHeader, TabSwitch, hl, screenButton } from './shared';

interface CustomizeScreenProps {
  params: BrewParams;
  blocker: BrewBlocker | null;
  highlight: HighlightTarget | null;
  tab: SettingsTab;
  onTab: (tab: SettingsTab) => void;
  carafeAttached: boolean;
  milkLeftMl: number;
  dispatch: (action: MachineAction) => void;
  onBack: () => void;
}

const label = 'w-[3.9em] shrink-0 font-mono text-[0.68em] tracking-[0.12em] text-white/50 uppercase';

const FOAM_OPTIONS: readonly { value: FoamLevel; label: string }[] = [
  { value: 'dense', label: 'Dense' },
  { value: 'creamy', label: 'Creamy' },
  { value: 'light', label: 'Light' },
];

function Bean({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 16 20" aria-hidden="true" className="h-[1.15em] w-[0.95em]">
      <ellipse
        cx="8"
        cy="10"
        rx="6"
        ry="8.4"
        fill={filled ? '#fa6838' : 'none'}
        stroke={filled ? '#fa6838' : 'rgb(255 255 255 / .35)'}
        strokeWidth="1.4"
      />
      <path d="M8 2.5c-2.6 3.5 2.6 11.5 0 15" fill="none" stroke={filled ? '#0d0e10' : 'rgb(255 255 255 / .35)'} strokeWidth="1.3" />
    </svg>
  );
}

/** − value + control for water and milk volumes. */
function Stepper({
  name,
  rowLabel,
  value,
  min,
  max,
  step,
  onChange,
  highlighted,
}: {
  name: string;
  rowLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  highlighted: boolean;
}) {
  return (
    <div className={`flex items-center gap-[0.4em] ${hl(highlighted)}`}>
      <span className={label}>{rowLabel}</span>
      <button
        type="button"
        aria-label={`Decrease ${name}`}
        disabled={value <= min}
        onClick={() => onChange(value - step)}
        className={`${screenButton} grid size-[1.55em] place-items-center bg-white/[0.08] hover:bg-white/15`}
      >
        −
      </button>
      <output aria-live="polite" aria-label={name} className="w-[3.6em] text-center font-mono tabular-nums">
        {value}
        <span className="text-[0.75em] text-white/50"> ml</span>
      </output>
      <button
        type="button"
        aria-label={`Increase ${name}`}
        disabled={value >= max}
        onClick={() => onChange(value + step)}
        className={`${screenButton} grid size-[1.55em] place-items-center bg-white/[0.08] hover:bg-white/15`}
      >
        +
      </button>
      <span className="ml-auto font-mono text-[0.62em] text-white/35">
        {min}–{max}
      </span>
    </div>
  );
}

export function CustomizeScreen({
  params,
  blocker,
  highlight,
  tab,
  onTab,
  carafeAttached,
  milkLeftMl,
  dispatch,
  onBack,
}: CustomizeScreenProps) {
  const recipe = getRecipe(params.recipeId);
  const planned = computeBrewResult(params);
  const milk = recipe.milk;
  const showMilk = milk !== undefined && tab === 'milk';

  return (
    <div className="screen-in flex h-full flex-col gap-[0.5em]">
      <ScreenHeader
        right={
          milk ? (
            <TabSwitch
              label="Settings page"
              value={tab}
              options={[
                { value: 'coffee', label: 'Coffee' },
                { value: 'milk', label: 'Milk' },
              ]}
              onChange={onTab}
            />
          ) : planned.ratio ? (
            `${planned.coffeeG} g · 1:${planned.ratio.toFixed(1)}`
          ) : (
            `${planned.temperatureC}°C`
          )
        }
      >
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to recipe menu"
          className={`${screenButton} -ml-[0.15em] grid size-[1.5em] shrink-0 place-items-center bg-white/[0.06] hover:bg-white/15`}
        >
          <span aria-hidden="true">‹</span>
        </button>
        <span className="truncate">{recipe.name}</span>
      </ScreenHeader>

      {showMilk && milk ? (
        <>
          <Stepper
            name="milk volume"
            rowLabel="Milk"
            value={params.milkMl}
            min={milk.rangeMl.min}
            max={milk.rangeMl.max}
            step={MILK_STEP_ML}
            onChange={(milkMl) => dispatch({ type: 'setMilk', milkMl })}
            highlighted={highlight === 'milk'}
          />
          <div className={`flex items-center gap-[0.4em] ${hl(highlight === 'foam')}`}>
            <span className={label}>Foam</span>
            <TabSwitch
              label="Milk foam consistency"
              size="md"
              value={params.foam}
              options={FOAM_OPTIONS}
              onChange={(foam) => dispatch({ type: 'setFoam', foam })}
            />
          </div>
          <div className={`flex items-center gap-[0.4em] ${hl(highlight === 'carafe')}`}>
            <span className={label}>Carafe</span>
            <span className={`text-[0.78em] ${carafeAttached ? 'text-white/70' : 'text-crema'}`}>
              {carafeAttached ? `Attached · ${milkLeftMl} ml left` : 'Detached'}
            </span>
            <button
              type="button"
              onClick={() => dispatch({ type: 'setCarafe', attached: !carafeAttached })}
              className={`${screenButton} ml-auto bg-white/[0.06] px-[0.55em] py-[0.2em] text-[0.72em] text-white/75 hover:bg-white/15`}
            >
              {carafeAttached ? 'Detach' : 'Attach'}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className={`flex items-center gap-[0.4em] ${hl(highlight === 'aroma')}`}>
            <span className={label}>Aroma</span>
            {recipe.supportsAroma ? (
              <div role="group" aria-label="Coffee amount (aroma)" className="flex items-center gap-[0.15em]">
                {AROMA_LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    aria-label={`Aroma ${level} of 5, ${AROMA_TO_GRAMS[level]} grams`}
                    aria-pressed={params.aroma === level}
                    onClick={() => dispatch({ type: 'setAroma', aroma: level })}
                    className={`${screenButton} p-[0.12em] hover:bg-white/10`}
                  >
                    <Bean filled={level <= params.aroma} />
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-[0.8em] text-white/45">No coffee — water only</span>
            )}
          </div>

          <Stepper
            name={milk ? 'coffee water volume' : 'water volume'}
            rowLabel={milk ? 'Shot' : 'Water'}
            value={params.waterMl}
            min={recipe.waterRangeMl.min}
            max={recipe.waterRangeMl.max}
            step={WATER_STEP_ML}
            onChange={(waterMl) => dispatch({ type: 'setWater', waterMl })}
            highlighted={highlight === 'water'}
          />

          <div className="flex items-center gap-[0.5em]">
            <div className={hl(highlight === 'temperature')}>
              <TabSwitch
                label="Water temperature"
                size="md"
                value={params.temperature}
                options={[
                  { value: 'standard', label: 'Std' },
                  { value: 'high', label: 'High °' },
                ]}
                onChange={(temperature) => dispatch({ type: 'setTemperature', temperature })}
              />
            </div>
            {recipe.supportsExtraShot && (
              <button
                type="button"
                role="switch"
                aria-checked={params.extraShot}
                onClick={() => dispatch({ type: 'setExtraShot', value: !params.extraShot })}
                className={`${screenButton} ${hl(highlight === 'extraShot')} flex items-center gap-[0.35em] px-[0.5em] py-[0.28em] text-[0.78em] ${
                  params.extraShot ? 'bg-crema/20 text-crema' : 'bg-white/[0.06] text-white/70 hover:text-white'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-[0.6em] rounded-full ${params.extraShot ? 'bg-crema' : 'border border-white/40'}`}
                />
                Extra shot
                <span className="font-mono text-[0.85em] opacity-60">+{EXTRA_SHOT_WATER_ML}</span>
              </button>
            )}
          </div>
        </>
      )}

      {/* Brew */}
      <div className="mt-auto">
        {blocker ? (
          <button
            type="button"
            onClick={() => dispatch(BLOCKER_FIX[blocker].action)}
            className={`${screenButton} w-full border border-crema/60 py-[0.45em] text-crema hover:bg-crema/10`}
          >
            {BLOCKER_FIX[blocker].label} — tap to fix
          </button>
        ) : (
          <button
            type="button"
            onClick={() => dispatch({ type: 'startBrew' })}
            className={`${screenButton} flex w-full items-center justify-center gap-[0.5em] bg-crema py-[0.45em] text-screen hover:bg-[#ff7d52]`}
          >
            Brew {recipe.name}
            <span aria-hidden="true">▸</span>
          </button>
        )}
      </div>
    </div>
  );
}
