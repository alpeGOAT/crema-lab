import { getRecipe } from '../../../data/recipes';
import { getPourPhase } from '../../../simulation';
import type { BrewResult, MachineAction } from '../../../simulation';
import { ProgressBar, ScreenHeader, screenButton } from './shared';

interface BrewingScreenProps {
  brew: BrewResult;
  progress: number;
  dispatch: (action: MachineAction) => void;
}

const FOAM_LABEL = { dense: 'dense', creamy: 'creamy', light: 'light' } as const;

/** Human label for what the machine is doing right now. */
function phaseLabel(brew: BrewResult, progress: number): string {
  const recipe = getRecipe(brew.recipeId);
  const phase = getPourPhase(brew, progress);
  if (phase === 'milk') return `Frothing milk · ${FOAM_LABEL[brew.foam ?? 'creamy']} foam`;
  if (phase === 'water') return brew.coffeeG === 0 ? 'Dispensing hot water' : 'Adding hot water';

  // Coffee: progress within the coffee segment of the brew.
  const total = brew.waterMl + brew.milkMl;
  const milkFirst = recipe.milk?.milkFirst ?? false;
  const coffeeShare = (recipe.espressoBaseMl ?? brew.waterMl) / total;
  const start = milkFirst ? brew.milkMl / total : 0;
  const local = (progress - start) / coffeeShare;
  if (local < 0.25) return `Grinding ${brew.coffeeG} g`;
  if (local < 0.45) return 'Pre-infusion';
  return 'Extracting';
}

export function BrewingScreen({ brew, progress, dispatch }: BrewingScreenProps) {
  const recipe = getRecipe(brew.recipeId);
  const total = brew.waterMl + brew.milkMl;
  const poured = Math.round(progress * total);

  return (
    <div className="screen-in flex h-full flex-col gap-[0.5em]">
      <ScreenHeader right={`${brew.temperatureC}°C`}>{recipe.name}</ScreenHeader>
      <div className="flex flex-1 flex-col justify-center gap-[0.45em]">
        <p className="font-mono text-[0.7em] tracking-[0.18em] text-crema uppercase" aria-live="polite">
          {phaseLabel(brew, progress)}
        </p>
        <p className="font-mono text-[2.2em] leading-none tabular-nums">
          {poured}
          <span className="text-[0.4em] text-white/50"> / {total} ml</span>
        </p>
        <ProgressBar value={progress} label="Brewing progress" />
      </div>
      <button
        type="button"
        onClick={() => dispatch({ type: 'cancelBrew' })}
        className={`${screenButton} w-full border border-white/20 py-[0.4em] text-white/80 hover:bg-white/10`}
      >
        Stop
      </button>
    </div>
  );
}
