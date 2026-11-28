import { getRecipe } from '../../data/recipes';
import type { CoffeeMachineApi } from '../../hooks/useCoffeeMachine';
import {
  BEAN_HOPPER_CAPACITY_G,
  LOW_BEANS_THRESHOLD_G,
  LOW_WATER_THRESHOLD_ML,
  MILK_CARAFE_CAPACITY_ML,
  WATER_TANK_CAPACITY_ML,
  getPourPhase,
} from '../../simulation';
import type { MachineState, PourPhase } from '../../simulation';
import { Carafe } from './Carafe';
import { Cup } from './Cup';
import { CUP_BOTTOM, HOPPER_BOX, TANK_BOX, VIEW_H, VIEW_W, liquidTopY } from './geometry';
import { LevelGauge } from './LevelGauge';
import { MachineBody } from './MachineBody';
import { MachineDisplay } from './MachineDisplay';
import { PowerButton } from './PowerButton';
import { Spouts } from './Spouts';
import type { PourKind } from './Spouts';

/** Shot colour used for the coffee stream of milk drinks (their liquidColor is the milky blend). */
const MILK_DRINK_SHOT = '#3d2311';

/** Derive what the cup, spouts and carafe should look like from the machine state. */
function deriveVisuals(state: MachineState) {
  const { status, progress, activeBrew, lastResult, params } = state;
  const brew = status === 'brewing' ? activeBrew : status === 'done' ? lastResult : null;
  const recipe = getRecipe(brew?.recipeId ?? params.recipeId);

  const phase: PourPhase | null = status === 'brewing' && brew ? getPourPhase(brew, progress) : null;
  let spoutPour: PourKind = null;
  if (status === 'warming' && progress >= 0.55) spoutPour = 'rinse';
  if (phase === 'coffee' || phase === 'water') spoutPour = phase;

  const fill = !brew ? 0 : status === 'brewing' ? progress * brew.fillRatio : brew.fillRatio;
  const steaming = status === 'done' || (status === 'brewing' && progress > 0.35);
  return { brew, recipe, phase, spoutPour, fill, steaming };
}

export function CoffeeMachine({ api }: { api: CoffeeMachineApi }) {
  const { state, highlight, dispatch } = api;
  const { brew, recipe, phase, spoutPour, fill, steaming } = deriveVisuals(state);
  const surfaceY = liquidTopY(recipe.cup, fill);

  return (
    <div
      id="machine"
      tabIndex={-1}
      className="relative mx-auto w-full max-w-[460px] outline-none [container-type:inline-size]"
      role="group"
      aria-label="Interactive coffee machine simulator"
    >
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="block h-auto w-full" aria-hidden="true">
        <MachineBody status={state.status} />
        <LevelGauge
          box={HOPPER_BOX}
          level={state.resources.beansG / BEAN_HOPPER_CAPACITY_G}
          fill="#7a4a26"
          label="BEANS"
          low={state.resources.beansG < LOW_BEANS_THRESHOLD_G}
          highlighted={highlight === 'hopper'}
        />
        <LevelGauge
          box={TANK_BOX}
          level={state.resources.waterMl / WATER_TANK_CAPACITY_ML}
          fill="#5d8bff"
          label="WATER"
          low={state.resources.waterMl < LOW_WATER_THRESHOLD_ML}
          highlighted={highlight === 'tank'}
        />
        <Cup
          size={recipe.cup}
          fill={fill}
          layers={brew?.layers ?? []}
          cremaColor={brew?.cremaColor ?? null}
          cremaThickness={brew?.cremaThickness ?? 0}
          steaming={steaming}
        />
        <Spouts
          pour={spoutPour}
          streamEndY={spoutPour === 'rinse' ? CUP_BOTTOM - 4 : surfaceY}
          coffeeColor={brew && brew.milkMl > 0 ? MILK_DRINK_SHOT : (brew?.liquidColor ?? '#3a2010')}
          highlighted={highlight === 'spouts'}
        />
        <Carafe
          attached={state.carafeAttached}
          level={state.resources.milkMl / MILK_CARAFE_CAPACITY_ML}
          foam={state.params.foam}
          pouring={phase === 'milk'}
          streamEndY={surfaceY}
          highlighted={highlight === 'carafe' || highlight === 'foam'}
        />
      </svg>
      <MachineDisplay api={api} />
      <PowerButton status={state.status} highlighted={highlight === 'power'} dispatch={dispatch} />
    </div>
  );
}
