import { getRecipe } from '../data/recipes';
import {
  AROMA_TO_GRAMS,
  BEAN_HOPPER_CAPACITY_G,
  BREW_BASE_MS,
  BREW_MAX_MS,
  BREW_MS_PER_ML,
  CUP_CAPACITY_ML,
  EXTRA_SHOT_BOOST_G,
  EXTRA_SHOT_WATER_ML,
  FOAM_COLOR,
  FOAM_EXPANSION,
  FOAM_RATIO,
  HOT_WATER_COLOR,
  MAX_COFFEE_G,
  MAX_WATER_ML,
  MILK_CARAFE_CAPACITY_ML,
  MILK_COLOR,
  MIN_COFFEE_G,
  MIN_WATER_ML,
  RATIO_STRONGEST,
  RATIO_WEAKEST,
  RINSE_WATER_ML,
  WATER_TANK_CAPACITY_ML,
  WATER_TEMP_C,
} from './constants';
import type {
  BrewBlocker,
  BrewStage,
  BrewParams,
  BrewResult,
  CupLayer,
  FoamLevel,
  MachineAction,
  MachineState,
  MachineStatus,
  PourPhase,
  RecipeId,
  StrengthLevel,
} from './types';

// ---------- small pure helpers ----------

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const clamp01 = (value: number): number => clamp(value, 0, 1);

const roundTo = (value: number, step: number): number => Math.round(value / step) * step;

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Linear mix between two hex colours. t=0 -> a, t=1 -> b. */
export function mixHex(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const k = clamp01(t);
  const out = ca.map((c, i) => Math.round(c + (cb[i] - c) * k));
  return `#${out.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

// ---------- brew calculations ----------

export function clampWaterForRecipe(recipeId: RecipeId, waterMl: number): number {
  const { min, max } = getRecipe(recipeId).waterRangeMl;
  return clamp(Math.round(waterMl), Math.max(min, MIN_WATER_ML), Math.min(max, MAX_WATER_ML));
}

/** Milk for the recipe, clamped to its range; 0 for recipes without milk. */
export function clampMilkForRecipe(recipeId: RecipeId, milkMl: number): number {
  const milk = getRecipe(recipeId).milk;
  if (!milk) return 0;
  return clamp(Math.round(milkMl), milk.rangeMl.min, milk.rangeMl.max);
}

export function computeCoffeeGrams(params: BrewParams): number {
  const recipe = getRecipe(params.recipeId);
  if (!recipe.supportsAroma) return 0;
  const base = AROMA_TO_GRAMS[params.aroma] * recipe.doseMultiplier;
  const boost = recipe.supportsExtraShot && params.extraShot ? EXTRA_SHOT_BOOST_G : 0;
  return roundTo(clamp(base + boost, MIN_COFFEE_G, MAX_COFFEE_G), 0.5);
}

export function strengthFromScore(score: number): Exclude<StrengthLevel, 'none'> {
  if (score >= 0.8) return 'intense';
  if (score >= 0.6) return 'strong';
  if (score >= 0.35) return 'balanced';
  return 'mild';
}

const TASTE_NOTES: Record<StrengthLevel, string[]> = {
  none: ['Clean hot water', 'Ready for tea or pre-heating'],
  mild: ['Light body', 'Gentle acidity', 'Easy-drinking'],
  balanced: ['Rounded body', 'Caramel sweetness', 'Smooth finish'],
  strong: ['Full body', 'Roasted cocoa', 'Bold finish'],
  intense: ['Syrupy body', 'Dark chocolate', 'Lingering finish'],
};

const MILK_TASTE_NOTES: Record<Exclude<StrengthLevel, 'none'>, string[]> = {
  mild: ['Milky sweetness', 'Soft coffee note'],
  balanced: ['Caramel & cream', 'Rounded body'],
  strong: ['Cocoa & cream', 'Coffee-forward'],
  intense: ['Bold espresso through milk', 'Dark chocolate'],
};

const FOAM_NOTE: Record<FoamLevel, string> = {
  dense: 'Thick, airy foam',
  creamy: 'Velvety foam',
  light: 'Silky microfoam',
};

/** Strength score of the coffee part from its water:coffee ratio (+ a nudge for high temperature). */
function coffeeScore(ratio: number, params: BrewParams): number {
  const ratioScore = (RATIO_WEAKEST - ratio) / (RATIO_WEAKEST - RATIO_STRONGEST);
  return clamp01(ratioScore + (params.temperature === 'high' ? 0.06 : 0));
}

const coffeeColor = (score: number) => mixHex('#a3713f', '#24130a', score);

/**
 * Warm coffee→milk ramp. A straight RGB mix of dark coffee and off-white milk passes through
 * a greyish taupe; real milky coffee goes through warm browns and caramel instead.
 */
const MILK_RAMP: readonly [number, string][] = [
  [0.45, '#8a5a33'], // warm brown (cortado)
  [0.75, '#c39467'], // caramel latte
  [1, '#ead6b8'], // cream
];

/** Colour of coffee `shot` with a share `t` (0..1) of milk mixed in. */
export function milkCoffeeColor(shot: string, t: number): string {
  let from: [number, string] = [0, shot];
  for (const stop of MILK_RAMP) {
    if (t <= stop[0]) return mixHex(from[1], stop[1], (t - from[0]) / (stop[0] - from[0]));
    from = stop;
  }
  return MILK_RAMP[MILK_RAMP.length - 1][1];
}

/** Milk-drink volumes in the cup: liquid (coffee + milk that stayed liquid) and foam. */
export function milkVolumes(waterMl: number, milkMl: number, foam: FoamLevel, foamFactor: number) {
  const foamedMilk = milkMl * FOAM_RATIO[foam] * foamFactor;
  const liquidMl = waterMl + milkMl - foamedMilk;
  const foamMl = foamedMilk * FOAM_EXPANSION;
  return { foamedMilk, liquidMl, foamMl, totalMl: liquidMl + foamMl };
}

/** Water an Extra Shot adds on top of the chosen volume (0 when off or unsupported). */
export function extraShotWater(params: BrewParams): number {
  return getRecipe(params.recipeId).supportsExtraShot && params.extraShot ? EXTRA_SHOT_WATER_ML : 0;
}

/** Total water through the coffee spouts: the chosen volume plus any extra shot. */
function brewWaterMl(params: BrewParams): number {
  return clampWaterForRecipe(params.recipeId, params.waterMl) + extraShotWater(params);
}

export function computeBrewResult(params: BrewParams): BrewResult {
  const recipe = getRecipe(params.recipeId);
  const extraShotMl = extraShotWater(params);
  const waterMl = brewWaterMl(params);
  const milkMl = clampMilkForRecipe(params.recipeId, params.milkMl);
  const coffeeG = computeCoffeeGrams(params);
  const temperatureC = WATER_TEMP_C[params.temperature];
  const cupMl = recipe.cupMl ?? CUP_CAPACITY_ML[recipe.cup];

  // Hot water
  if (coffeeG === 0) {
    return {
      recipeId: recipe.id,
      coffeeG: 0,
      waterMl,
      extraShotMl,
      milkMl: 0,
      foam: null,
      ratio: null,
      strength: 'none',
      strengthScore: 0,
      temperatureC,
      liquidColor: HOT_WATER_COLOR,
      cremaColor: null,
      cremaThickness: 0,
      layers: [{ color: HOT_WATER_COLOR, ratio: 1 }],
      fillRatio: clamp(waterMl / cupMl, 0.15, 0.92),
      tasteNotes: TASTE_NOTES.none,
    };
  }

  const ratio = waterMl / coffeeG;
  const score = coffeeScore(ratio, params);
  const shotColor = coffeeColor(score);
  const roundedRatio = Math.round(ratio * 10) / 10;

  // LatteCrema milk drinks
  if (recipe.milk && milkMl > 0) {
    const { layered, foamFactor } = recipe.milk;
    const { liquidMl, foamMl, totalMl } = milkVolumes(waterMl, milkMl, params.foam, foamFactor);
    const milkShare = milkMl / (milkMl + waterMl);
    const strengthScore = clamp01(score * (1 - 0.6 * milkShare));
    const strength = strengthFromScore(strengthScore);
    const blend = milkCoffeeColor(shotColor, milkShare * 0.85);
    const foamRatio = foamMl / totalMl;

    const layers: CupLayer[] = layered
      ? [
          { color: MILK_COLOR, ratio: (liquidMl - waterMl) / totalMl },
          { color: milkCoffeeColor(shotColor, 0.35), ratio: waterMl / totalMl },
          { color: FOAM_COLOR[params.foam], ratio: foamRatio },
        ]
      : [
          { color: blend, ratio: liquidMl / totalMl },
          { color: FOAM_COLOR[params.foam], ratio: foamRatio },
        ];

    const notes = [...MILK_TASTE_NOTES[strength], FOAM_NOTE[params.foam]];
    return {
      recipeId: recipe.id,
      coffeeG,
      waterMl,
      extraShotMl,
      milkMl,
      foam: params.foam,
      ratio: roundedRatio,
      strength,
      strengthScore,
      temperatureC,
      liquidColor: blend,
      cremaColor: null,
      cremaThickness: 0,
      layers,
      fillRatio: clamp(totalMl / cupMl, 0.15, 0.92),
      tasteNotes: params.temperature === 'high' ? [...notes, 'Roastier edge'] : notes,
    };
  }

  // Black coffee
  const strength = strengthFromScore(score);
  return {
    recipeId: recipe.id,
    coffeeG,
    waterMl,
    extraShotMl,
    milkMl: 0,
    foam: null,
    ratio: roundedRatio,
    strength,
    strengthScore: score,
    temperatureC,
    liquidColor: shotColor,
    cremaColor: mixHex('#e0b07a', '#a8683a', score),
    cremaThickness: clamp01(1 - (ratio - RATIO_STRONGEST) / 12),
    layers: [{ color: shotColor, ratio: 1 }],
    fillRatio: clamp(waterMl / cupMl, 0.15, 0.92),
    tasteNotes: params.temperature === 'high' ? [...TASTE_NOTES[strength], 'Roastier edge'] : TASTE_NOTES[strength],
  };
}

export function getBrewDurationMs(params: BrewParams): number {
  const milkMl = clampMilkForRecipe(params.recipeId, params.milkMl);
  return Math.min(BREW_MAX_MS, BREW_BASE_MS + (brewWaterMl(params) + milkMl) * BREW_MS_PER_ML);
}

/** ml that goes through the coffee spouts as coffee (Americano: espresso base + any extra shot). */
function coffeeMl(brew: BrewResult): number {
  const base = getRecipe(brew.recipeId).espressoBaseMl;
  return base === undefined ? brew.waterMl : base + brew.extraShotMl;
}

/**
 * What the machine is dispensing at `progress` (0..1) of a brew.
 * Milk-first drinks froth milk, then extract; flat white / cortado extract, then add milk;
 * Americano extracts, then tops up with hot water.
 */
export function getPourPhase(brew: BrewResult, progress: number): PourPhase {
  const recipe = getRecipe(brew.recipeId);
  if (brew.coffeeG === 0) return 'water';
  if (recipe.milk && brew.milkMl > 0) {
    const milkShare = brew.milkMl / (brew.milkMl + brew.waterMl);
    if (recipe.milk.milkFirst) return progress < milkShare ? 'milk' : 'coffee';
    return progress < 1 - milkShare ? 'coffee' : 'milk';
  }
  if (recipe.espressoBaseMl !== undefined && progress > coffeeMl(brew) / brew.waterMl) return 'water';
  return 'coffee';
}

/**
 * Finer-grained stage of a brew, used by the display text and the machine sounds.
 * The coffee segment is split into grinding → pre-infusion → extracting.
 */
export function getBrewStage(brew: BrewResult, progress: number): BrewStage {
  const phase = getPourPhase(brew, progress);
  if (phase === 'milk') return 'frothing';
  if (phase === 'water') return 'hotWater';
  const recipe = getRecipe(brew.recipeId);
  const total = brew.waterMl + brew.milkMl;
  const coffeeShare = coffeeMl(brew) / total;
  const start = recipe.milk?.milkFirst ? brew.milkMl / total : 0;
  const local = (progress - start) / coffeeShare;
  if (local < 0.25) return 'grinding';
  if (local < 0.45) return 'preInfusion';
  return 'extracting';
}

export function getBrewBlocker(state: MachineState): BrewBlocker | null {
  const planned = computeBrewResult(state.params);
  if (state.resources.waterMl < planned.waterMl) return 'noWater';
  if (state.resources.beansG < planned.coffeeG) return 'noBeans';
  if (planned.milkMl > 0) {
    if (!state.carafeAttached) return 'noCarafe';
    if (state.resources.milkMl < planned.milkMl) return 'noMilk';
  }
  return null;
}

export const isAdjustable = (status: MachineStatus): boolean => status === 'ready' || status === 'done';

// ---------- state machine ----------

export function paramsForRecipe(recipeId: RecipeId, previous?: BrewParams): BrewParams {
  const recipe = getRecipe(recipeId);
  return {
    recipeId,
    aroma: recipe.defaultAroma,
    waterMl: recipe.defaultWaterMl,
    temperature: previous?.temperature ?? 'standard',
    extraShot: false,
    milkMl: recipe.milk?.defaultMl ?? 0,
    foam: recipe.milk?.defaultFoam ?? previous?.foam ?? 'creamy',
  };
}

export function createInitialState(): MachineState {
  return {
    status: 'off',
    params: paramsForRecipe('espresso'),
    resources: {
      waterMl: WATER_TANK_CAPACITY_ML,
      beansG: BEAN_HOPPER_CAPACITY_G,
      milkMl: MILK_CARAFE_CAPACITY_ML,
    },
    carafeAttached: true,
    progress: 0,
    activeBrew: null,
    lastResult: null,
  };
}

/** Param changes are allowed when ready, and from done they bring the machine back to ready. */
function adjust(state: MachineState, params: BrewParams): MachineState {
  if (!isAdjustable(state.status)) return state;
  return { ...state, status: 'ready', progress: 0, params };
}

function consume(state: MachineState, brew: BrewResult, fraction: number): MachineState['resources'] {
  return {
    waterMl: Math.max(0, Math.round(state.resources.waterMl - brew.waterMl * fraction)),
    beansG: Math.max(0, roundTo(state.resources.beansG - brew.coffeeG * Math.min(1, fraction * 4), 0.5)),
    milkMl: Math.max(0, Math.round(state.resources.milkMl - brew.milkMl * fraction)),
  };
}

export function machineReducer(state: MachineState, action: MachineAction): MachineState {
  switch (action.type) {
    case 'power':
      return state.status === 'off'
        ? { ...state, status: 'warming', progress: 0 }
        : { ...state, status: 'off', progress: 0, activeBrew: null };

    case 'tick':
      if (state.status !== 'warming' && state.status !== 'brewing') return state;
      return { ...state, progress: clamp01(action.progress) };

    case 'warmupComplete':
      if (state.status !== 'warming') return state;
      return {
        ...state,
        status: 'ready',
        progress: 0,
        resources: {
          ...state.resources,
          waterMl: Math.max(0, state.resources.waterMl - RINSE_WATER_ML),
        },
      };

    case 'selectRecipe':
      return adjust(state, paramsForRecipe(action.recipeId, state.params));

    case 'setAroma':
      if (!getRecipe(state.params.recipeId).supportsAroma) return state;
      return adjust(state, { ...state.params, aroma: action.aroma });

    case 'setWater':
      return adjust(state, {
        ...state.params,
        waterMl: clampWaterForRecipe(state.params.recipeId, action.waterMl),
      });

    case 'setTemperature':
      return adjust(state, { ...state.params, temperature: action.temperature });

    case 'setExtraShot':
      if (!getRecipe(state.params.recipeId).supportsExtraShot) return state;
      return adjust(state, { ...state.params, extraShot: action.value });

    case 'setMilk':
      if (!getRecipe(state.params.recipeId).milk) return state;
      return adjust(state, { ...state.params, milkMl: clampMilkForRecipe(state.params.recipeId, action.milkMl) });

    case 'setFoam':
      if (!getRecipe(state.params.recipeId).milk) return state;
      return adjust(state, { ...state.params, foam: action.foam });

    case 'setCarafe':
      if (state.status === 'brewing') return state;
      return { ...state, carafeAttached: action.attached };

    case 'startBrew': {
      if (!isAdjustable(state.status) || getBrewBlocker(state)) return state;
      return { ...state, status: 'brewing', progress: 0, activeBrew: computeBrewResult(state.params) };
    }

    case 'brewComplete':
      if (state.status !== 'brewing' || !state.activeBrew) return state;
      return {
        ...state,
        status: 'done',
        progress: 1,
        resources: consume(state, state.activeBrew, 1),
        lastResult: state.activeBrew,
        activeBrew: null,
      };

    case 'cancelBrew':
      if (state.status !== 'brewing' || !state.activeBrew) return state;
      return {
        ...state,
        status: 'ready',
        progress: 0,
        resources: consume(state, state.activeBrew, state.progress),
        activeBrew: null,
      };

    case 'reset':
      return state.status === 'done' ? { ...state, status: 'ready', progress: 0 } : state;

    case 'refillWater':
      if (state.status === 'brewing') return state;
      return { ...state, resources: { ...state.resources, waterMl: WATER_TANK_CAPACITY_ML } };

    case 'refillBeans':
      if (state.status === 'brewing') return state;
      return { ...state, resources: { ...state.resources, beansG: BEAN_HOPPER_CAPACITY_G } };

    case 'refillMilk':
      if (state.status === 'brewing') return state;
      return { ...state, resources: { ...state.resources, milkMl: MILK_CARAFE_CAPACITY_ML } };
  }
}
