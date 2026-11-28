import { getRecipe } from '../../../data/recipes';
import type { BrewBlocker, BrewResult, MachineAction } from '../../../simulation';
import { describeResult } from '../../showcase/format';
import { ScreenHeader, screenButton } from './shared';

interface DoneScreenProps {
  result: BrewResult;
  blocker: BrewBlocker | null;
  dispatch: (action: MachineAction) => void;
  onMenu: () => void;
}

export function DoneScreen({ result, blocker, dispatch, onMenu }: DoneScreenProps) {
  const recipe = getRecipe(result.recipeId);
  return (
    <div className="screen-in flex h-full flex-col gap-[0.5em]">
      <ScreenHeader right="Done">Enjoy</ScreenHeader>
      <div className="flex flex-1 flex-col justify-center gap-[0.3em]">
        <p className="text-[1.7em] leading-none font-semibold tracking-tight">{recipe.name}</p>
        <p className="font-mono text-[0.72em] text-white/60">{describeResult(result)}</p>
        <p className="text-[0.8em] text-crema">{result.tasteNotes.slice(0, 2).join(' · ')}</p>
      </div>
      <div className="grid grid-cols-2 gap-[0.4em]">
        <button
          type="button"
          onClick={onMenu}
          className={`${screenButton} border border-white/20 py-[0.4em] text-white/80 hover:bg-white/10`}
        >
          Menu
        </button>
        <button
          type="button"
          disabled={blocker !== null}
          onClick={() => dispatch({ type: 'startBrew' })}
          className={`${screenButton} bg-crema py-[0.4em] text-screen hover:bg-[#ff7d52]`}
        >
          {blocker ? 'Refill needed' : 'Brew again'}
        </button>
      </div>
    </div>
  );
}
