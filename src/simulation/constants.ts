import type { AromaLevel, CupSize, FoamLevel, Temperature } from './types';

export const WATER_TANK_CAPACITY_ML = 1900;
export const BEAN_HOPPER_CAPACITY_G = 250;
export const LOW_WATER_THRESHOLD_ML = 300;
export const LOW_BEANS_THRESHOLD_G = 40;

/** 5 aroma levels mapped to ground coffee dose in grams. */
export const AROMA_TO_GRAMS: Record<AromaLevel, number> = { 1: 7, 2: 8.5, 3: 10, 4: 12, 5: 14 };
export const AROMA_LEVELS: readonly AromaLevel[] = [1, 2, 3, 4, 5];
/** An Extra Shot adds one more single espresso shot: its own dose and its own water (~1:3.6). */
export const EXTRA_SHOT_BOOST_G = 7;
export const EXTRA_SHOT_WATER_ML = 25;
export const MIN_COFFEE_G = 7;
export const MAX_COFFEE_G = 20;

export const MIN_WATER_ML = 20;
export const MAX_WATER_ML = 250;
export const WATER_STEP_ML = 10;

export const CUP_CAPACITY_ML: Record<CupSize, number> = { small: 90, medium: 200, large: 280 };
export const WATER_TEMP_C: Record<Temperature, number> = { standard: 88, high: 93 };

/** Ratio bounds used to normalise strength (water ml per coffee g). */
export const RATIO_STRONGEST = 2;
export const RATIO_WEAKEST = 25;

export const WARMUP_DURATION_MS = 3200;
export const RINSE_WATER_ML = 40;
export const BREW_BASE_MS = 2200;
export const BREW_MS_PER_ML = 22;
export const BREW_MAX_MS = 8500;

export const HOT_WATER_COLOR = '#cfe0e6';

// ---------- Phase 2: LatteCrema Hot milk system ----------

/** Simulated carafe capacity (demo value). */
export const MILK_CARAFE_CAPACITY_ML = 500;
export const LOW_MILK_THRESHOLD_ML = 120;
export const MILK_STEP_ML = 10;
export const FOAM_LEVELS: readonly FoamLevel[] = ['dense', 'creamy', 'light'];
/** Share of the milk turned into foam per consistency (before the recipe's foamFactor). */
export const FOAM_RATIO: Record<FoamLevel, number> = { dense: 0.45, creamy: 0.3, light: 0.15 };
/** Air makes foam take more room in the cup than the milk it came from. */
export const FOAM_EXPANSION = 1.6;
export const MILK_COLOR = '#f2e9da';
/** Foam tones: warm cream; denser foam is airier and paler, lighter microfoam picks up more coffee. */
export const FOAM_COLOR: Record<FoamLevel, string> = { dense: '#f5e6cc', creamy: '#efdcbc', light: '#e6cfa6' };
