/** Machine lifecycle: off -> warming -> ready -> brewing -> done */
export type MachineStatus = 'off' | 'warming' | 'ready' | 'brewing' | 'done';

/** Phase 1 black coffee & utility recipes. */
export type CoffeeRecipeId = 'espresso' | 'doppio' | 'coffee' | 'longCoffee' | 'americano' | 'hotWater';
/** Phase 2 LatteCrema Hot milk recipes. */
export type MilkRecipeId = 'cappuccino' | 'latteMacchiato' | 'flatWhite' | 'cortado';
export type RecipeId = CoffeeRecipeId | MilkRecipeId;

/** What the machine dispenses. */
export type RecipeKind = 'coffee' | 'water' | 'milk';

export type AromaLevel = 1 | 2 | 3 | 4 | 5;
export type Temperature = 'standard' | 'high';
export type CupSize = 'small' | 'medium' | 'large';
export type StrengthLevel = 'none' | 'mild' | 'balanced' | 'strong' | 'intense';
/** LatteCrema foam consistency. */
export type FoamLevel = 'dense' | 'creamy' | 'light';

export interface MilkSpec {
  defaultMl: number;
  rangeMl: { min: number; max: number };
  defaultFoam: FoamLevel;
  /** How much of the milk this drink turns into foam (cappuccino 1 … cortado ~0.3). */
  foamFactor: number;
  /** Milk is dispensed before the coffee (cappuccino, latte macchiato). */
  milkFirst: boolean;
  /** Distinct milk / coffee / foam layers in the glass (latte macchiato). */
  layered: boolean;
}

export interface Recipe {
  id: RecipeId;
  name: string;
  tagline: string;
  kind: RecipeKind;
  defaultAroma: AromaLevel;
  /** Water through the coffee spouts (for milk drinks: the espresso part). */
  defaultWaterMl: number;
  waterRangeMl: { min: number; max: number };
  /** Multiplier on the aroma dose (e.g. Doppio+ grinds more coffee). */
  doseMultiplier: number;
  supportsAroma: boolean;
  supportsExtraShot: boolean;
  cup: CupSize;
  /**
   * Capacity (ml) of the glass this drink is served in, overriding the cup size default.
   * Milk drinks set it so even max settings + Extra Shot + dense foam stay below the brim.
   */
  cupMl?: number;
  /** For Americano: ml brewed through the coffee spouts before hot water tops up. */
  espressoBaseMl?: number;
  /** Present only on LatteCrema milk recipes. */
  milk?: MilkSpec;
}

export interface BrewParams {
  recipeId: RecipeId;
  aroma: AromaLevel;
  waterMl: number;
  temperature: Temperature;
  extraShot: boolean;
  /** Milk volume; 0 for non-milk recipes. */
  milkMl: number;
  foam: FoamLevel;
}

export interface Resources {
  waterMl: number;
  beansG: number;
  /** Milk left in the LatteCrema carafe. */
  milkMl: number;
}

/** One horizontal band of liquid in the cup, bottom to top; ratios sum to 1. */
export interface CupLayer {
  color: string;
  ratio: number;
}

export interface BrewResult {
  recipeId: RecipeId;
  coffeeG: number;
  /** All water through the coffee spouts, including an extra shot. */
  waterMl: number;
  /** Part of waterMl that came from the Extra Shot (0 if off). */
  extraShotMl: number;
  milkMl: number;
  foam: FoamLevel | null;
  /** water:coffee ratio of the coffee part, null for hot water */
  ratio: number | null;
  strength: StrengthLevel;
  /** 0 (weakest) .. 1 (most intense), diluted by milk for milk drinks */
  strengthScore: number;
  temperatureC: number;
  /** Overall drink colour (coffee/milk blend). */
  liquidColor: string;
  cremaColor: string | null;
  /** 0..1 crema layer thickness (black coffee only) */
  cremaThickness: number;
  /** Cup bands bottom → top (coffee, milk, foam). */
  layers: CupLayer[];
  /** 0..1 how full the cup ends up */
  fillRatio: number;
  tasteNotes: string[];
}

export type BrewBlocker = 'noWater' | 'noBeans' | 'noCarafe' | 'noMilk';

/** What is coming out of the machine at a given moment of a brew. */
export type PourPhase = 'coffee' | 'water' | 'milk';
/** Finer brew stage (display text + sounds). */
export type BrewStage = 'grinding' | 'preInfusion' | 'extracting' | 'frothing' | 'hotWater';

export interface MachineState {
  status: MachineStatus;
  params: BrewParams;
  resources: Resources;
  /** LatteCrema carafe plugged into the machine. */
  carafeAttached: boolean;
  /** 0..1 progress of the current warming or brewing cycle */
  progress: number;
  /** Planned outcome of the brew currently in progress */
  activeBrew: BrewResult | null;
  lastResult: BrewResult | null;
}

export type MachineAction =
  | { type: 'power' }
  | { type: 'tick'; progress: number }
  | { type: 'warmupComplete' }
  | { type: 'selectRecipe'; recipeId: RecipeId }
  | { type: 'setAroma'; aroma: AromaLevel }
  | { type: 'setWater'; waterMl: number }
  | { type: 'setTemperature'; temperature: Temperature }
  | { type: 'setExtraShot'; value: boolean }
  | { type: 'setMilk'; milkMl: number }
  | { type: 'setFoam'; foam: FoamLevel }
  | { type: 'setCarafe'; attached: boolean }
  | { type: 'startBrew' }
  | { type: 'brewComplete' }
  | { type: 'cancelBrew' }
  | { type: 'reset' }
  | { type: 'refillWater' }
  | { type: 'refillBeans' }
  | { type: 'refillMilk' };
