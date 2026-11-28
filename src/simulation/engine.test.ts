import { describe, expect, it } from 'vitest';
import {
  MILK_CARAFE_CAPACITY_ML,
  RINSE_WATER_ML,
  WATER_TANK_CAPACITY_ML,
  computeBrewResult,
  computeCoffeeGrams,
  createInitialState,
  getBrewBlocker,
  getBrewStage,
  getPourPhase,
  machineReducer,
  paramsForRecipe,
} from './index';
import { RECIPES, getRecipe } from '../data/recipes';
import type { MachineAction, MachineState, RecipeId } from './types';

const run = (actions: MachineAction[], from: MachineState = createInitialState()) =>
  actions.reduce(machineReducer, from);

describe('lifecycle', () => {
  it('goes off -> warming -> ready and rinses', () => {
    const s = run([{ type: 'power' }, { type: 'warmupComplete' }]);
    expect(s.status).toBe('ready');
    expect(s.resources.waterMl).toBe(WATER_TANK_CAPACITY_ML - RINSE_WATER_ML);
  });

  it('locks parameters while off and brewing', () => {
    const off = run([{ type: 'setWater', waterMl: 70 }]);
    expect(off.params.waterMl).toBe(40);
    const brewing = run([{ type: 'power' }, { type: 'warmupComplete' }, { type: 'startBrew' }, { type: 'setAroma', aroma: 1 }]);
    expect(brewing.status).toBe('brewing');
    expect(brewing.params.aroma).toBe(3);
  });

  it('completes a brew and consumes resources', () => {
    const s = run([{ type: 'power' }, { type: 'warmupComplete' }, { type: 'startBrew' }, { type: 'brewComplete' }]);
    expect(s.status).toBe('done');
    expect(s.lastResult?.recipeId).toBe('espresso');
    expect(s.resources.beansG).toBe(250 - 10);
  });

  it('blocks brewing when the tank is empty', () => {
    const ready = run([{ type: 'power' }, { type: 'warmupComplete' }]);
    const dry = { ...ready, resources: { waterMl: 10, beansG: 250, milkMl: 500 } };
    expect(getBrewBlocker(dry)).toBe('noWater');
    expect(machineReducer(dry, { type: 'startBrew' }).status).toBe('ready');
  });
});

describe('brew outcome', () => {
  it('maps aroma to grams and adds extra shot', () => {
    expect(computeCoffeeGrams({ ...paramsForRecipe('espresso'), aroma: 1 })).toBe(7);
    expect(computeCoffeeGrams({ ...paramsForRecipe('espresso'), aroma: 3, extraShot: true })).toBe(17);
    // 14 g + 7 g is capped at the 20 g machine limit
    expect(computeCoffeeGrams({ ...paramsForRecipe('espresso'), aroma: 5, extraShot: true })).toBe(20);
  });

  it('clamps water to the recipe range', () => {
    const s = run([{ type: 'power' }, { type: 'warmupComplete' }, { type: 'setWater', waterMl: 999 }]);
    expect(s.params.waterMl).toBe(70);
  });

  it('espresso is stronger than long coffee', () => {
    const espresso = computeBrewResult(paramsForRecipe('espresso'));
    const long = computeBrewResult(paramsForRecipe('longCoffee'));
    expect(espresso.strengthScore).toBeGreaterThan(long.strengthScore);
    expect(espresso.ratio).toBe(4);
  });

  it('black coffee is a single layer that sums to 1', () => {
    const espresso = computeBrewResult(paramsForRecipe('espresso'));
    expect(espresso.layers).toHaveLength(1);
    expect(espresso.milkMl).toBe(0);
  });

  it('hot water has no ratio or crema', () => {
    const water = computeBrewResult(paramsForRecipe('hotWater'));
    expect(water.ratio).toBeNull();
    expect(water.strength).toBe('none');
    expect(water.cremaColor).toBeNull();
  });
});

describe('LatteCrema milk (phase 2)', () => {
  const ready = () => run([{ type: 'power' }, { type: 'warmupComplete' }]);
  const sum = (layers: { ratio: number }[]) => layers.reduce((a, l) => a + l.ratio, 0);

  it('selecting a milk recipe loads milk + foam defaults', () => {
    const s = run([{ type: 'selectRecipe', recipeId: 'cappuccino' }], ready());
    expect(s.params.milkMl).toBe(90);
    expect(s.params.foam).toBe('dense');
  });

  it('needs the carafe attached and enough milk', () => {
    const cap = run([{ type: 'selectRecipe', recipeId: 'cappuccino' }], ready());
    const detached = machineReducer(cap, { type: 'setCarafe', attached: false });
    expect(getBrewBlocker(detached)).toBe('noCarafe');
    expect(machineReducer(detached, { type: 'startBrew' }).status).toBe('ready');
    const empty = { ...cap, resources: { ...cap.resources, milkMl: 20 } };
    expect(getBrewBlocker(empty)).toBe('noMilk');
    // black coffee does not care about the carafe
    const espresso = machineReducer(detached, { type: 'selectRecipe', recipeId: 'espresso' });
    expect(getBrewBlocker(espresso)).toBeNull();
  });

  it('consumes milk from the carafe', () => {
    const s = run(
      [{ type: 'selectRecipe', recipeId: 'latteMacchiato' }, { type: 'startBrew' }, { type: 'brewComplete' }],
      ready(),
    );
    expect(s.status).toBe('done');
    expect(s.resources.milkMl).toBe(MILK_CARAFE_CAPACITY_ML - 150);
    expect(s.lastResult?.foam).toBe('creamy');
  });

  it('clamps milk and ignores milk actions on black coffee', () => {
    const cap = run([{ type: 'selectRecipe', recipeId: 'cappuccino' }, { type: 'setMilk', milkMl: 999 }], ready());
    expect(cap.params.milkMl).toBe(120);
    const esp = run([{ type: 'setFoam', foam: 'light' }], ready());
    expect(esp.params.foam).toBe('creamy');
    expect(esp.params.milkMl).toBe(0);
  });

  it('denser foam gives a thicker foam layer', () => {
    const base = paramsForRecipe('cappuccino');
    const top = (foam: 'dense' | 'creamy' | 'light') => {
      const layers = computeBrewResult({ ...base, foam }).layers;
      return layers[layers.length - 1].ratio;
    };
    expect(top('dense')).toBeGreaterThan(top('creamy'));
    expect(top('creamy')).toBeGreaterThan(top('light'));
  });

  it('cup layers always sum to 1', () => {
    for (const id of ['cappuccino', 'latteMacchiato', 'flatWhite', 'cortado'] as const) {
      const r = computeBrewResult(paramsForRecipe(id));
      expect(sum(r.layers)).toBeCloseTo(1, 6);
      expect(r.fillRatio).toBeLessThanOrEqual(0.92);
    }
    expect(computeBrewResult(paramsForRecipe('latteMacchiato')).layers).toHaveLength(3);
  });

  it('milk softens strength compared with the same shot black', () => {
    const cortado = computeBrewResult(paramsForRecipe('cortado'));
    const black = computeBrewResult({ ...paramsForRecipe('espresso'), aroma: 4 });
    expect(cortado.strengthScore).toBeLessThan(black.strengthScore);
  });

  it('pours milk first for cappuccino and last for flat white', () => {
    const cap = computeBrewResult(paramsForRecipe('cappuccino'));
    expect(getPourPhase(cap, 0.1)).toBe('milk');
    expect(getPourPhase(cap, 0.95)).toBe('coffee');
    const fw = computeBrewResult(paramsForRecipe('flatWhite'));
    expect(getPourPhase(fw, 0.1)).toBe('coffee');
    expect(getPourPhase(fw, 0.95)).toBe('milk');
    const americano = computeBrewResult(paramsForRecipe('americano'));
    expect(getPourPhase(americano, 0.1)).toBe('coffee');
    expect(getPourPhase(americano, 0.9)).toBe('water');
  });
});

describe('brew stages', () => {
  it('walks grinding → pre-infusion → extracting for espresso', () => {
    const e = computeBrewResult(paramsForRecipe('espresso'));
    expect(getBrewStage(e, 0.1)).toBe('grinding');
    expect(getBrewStage(e, 0.35)).toBe('preInfusion');
    expect(getBrewStage(e, 0.8)).toBe('extracting');
  });

  it('froths first for cappuccino and dispenses water for hot water', () => {
    expect(getBrewStage(computeBrewResult(paramsForRecipe('cappuccino')), 0.2)).toBe('frothing');
    expect(getBrewStage(computeBrewResult(paramsForRecipe('hotWater')), 0.5)).toBe('hotWater');
  });
});

describe('extra shot', () => {
  it('fills the cup more and is still stronger', () => {
    for (const id of ['espresso', 'coffee', 'longCoffee', 'americano'] as const) {
      const plain = computeBrewResult(paramsForRecipe(id));
      const boosted = computeBrewResult({ ...paramsForRecipe(id), extraShot: true });
      expect(boosted.waterMl).toBe(plain.waterMl + 25);
      expect(boosted.extraShotMl).toBe(25);
      expect(boosted.fillRatio).toBeGreaterThan(plain.fillRatio);
      expect(boosted.strengthScore).toBeGreaterThanOrEqual(plain.strengthScore);
    }
  });

  it('uses more water from the tank and keeps the setting untouched', () => {
    const ready = run([{ type: 'power' }, { type: 'warmupComplete' }]);
    const s = run([{ type: 'setExtraShot', value: true }, { type: 'startBrew' }, { type: 'brewComplete' }], ready);
    expect(s.resources.waterMl).toBe(ready.resources.waterMl - 65);
    expect(s.params.waterMl).toBe(40);
  });

  it('counts the extra shot as coffee before Americano hot water', () => {
    const am = computeBrewResult({ ...paramsForRecipe('americano'), extraShot: true });
    // espresso base 40 + extra 25 = 65 of 175 ml → hot water from ~37%
    expect(getPourPhase(am, 0.33)).toBe('coffee');
    expect(getPourPhase(am, 0.4)).toBe('water');
  });

  it('is ignored where unsupported', () => {
    const doppio = computeBrewResult({ ...paramsForRecipe('doppio'), extraShot: true });
    expect(doppio.extraShotMl).toBe(0);
  });
});

describe('extra shot in milk drinks', () => {
  const MILK = ['cappuccino', 'latteMacchiato', 'flatWhite', 'cortado'] as const;
  const CAP = 0.92; // fillRatio clamp = brim

  it('shows a clear difference at default settings', () => {
    for (const id of MILK) {
      const plain = computeBrewResult(paramsForRecipe(id));
      const boosted = computeBrewResult({ ...paramsForRecipe(id), extraShot: true });
      // ≥ 6% of the glass ≈ 6 px of extra liquid on the drawn cup — clearly visible
      expect(boosted.fillRatio - plain.fillRatio, id).toBeGreaterThanOrEqual(0.06);
      expect(boosted.fillRatio, id).toBeLessThan(CAP);
    }
  });

  it('never reaches the brim, even at max water + milk + dense foam + extra shot', () => {
    for (const id of MILK) {
      const recipe = getRecipe(id);
      const worst = computeBrewResult({
        ...paramsForRecipe(id),
        waterMl: recipe.waterRangeMl.max,
        milkMl: recipe.milk!.rangeMl.max,
        foam: 'dense',
        extraShot: true,
      });
      expect(worst.fillRatio, id).toBeLessThan(CAP);
    }
  });
});

describe('no recipe ever overflows its glass', () => {
  const CAP = 0.92;
  const ALL = Object.keys(RECIPES) as RecipeId[];

  it('stays below the brim at max settings (+ extra shot, max milk, dense foam)', () => {
    for (const id of ALL) {
      const recipe = getRecipe(id);
      const worst = computeBrewResult({
        ...paramsForRecipe(id),
        aroma: 5,
        waterMl: recipe.waterRangeMl.max,
        milkMl: recipe.milk?.rangeMl.max ?? 0,
        foam: 'dense',
        extraShot: true,
      });
      expect(worst.fillRatio, id).toBeLessThan(CAP);
    }
  });

  it('extra shot visibly raises the level at default settings wherever supported', () => {
    for (const id of ALL.filter((r) => getRecipe(r).supportsExtraShot)) {
      const plain = computeBrewResult(paramsForRecipe(id));
      const boosted = computeBrewResult({ ...paramsForRecipe(id), extraShot: true });
      expect(boosted.fillRatio - plain.fillRatio, id).toBeGreaterThanOrEqual(0.06);
      expect(boosted.fillRatio, id).toBeLessThan(CAP);
    }
  });
});

describe('milk drink colour', () => {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

  it('is a warm brown, not grey (red clearly above blue)', () => {
    for (const id of ['cappuccino', 'latteMacchiato', 'flatWhite', 'cortado'] as const) {
      const [r, , b] = rgb(computeBrewResult(paramsForRecipe(id)).liquidColor);
      expect(r - b, id).toBeGreaterThanOrEqual(60);
    }
  });

  it('gets lighter with more milk', () => {
    const lum = (hex: string) => rgb(hex).reduce((a, c) => a + c, 0);
    const little = computeBrewResult({ ...paramsForRecipe('cappuccino'), milkMl: 60 });
    const lots = computeBrewResult({ ...paramsForRecipe('cappuccino'), milkMl: 120 });
    expect(lum(lots.liquidColor)).toBeGreaterThan(lum(little.liquidColor));
  });
});
