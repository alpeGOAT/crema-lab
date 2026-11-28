import type { MachineAction } from '../simulation/types';

/** Parts of the machine a feature card can spotlight. */
export type HighlightTarget =
  | 'power'
  | 'display'
  | 'aroma'
  | 'water'
  | 'temperature'
  | 'extraShot'
  | 'spouts'
  | 'tank'
  | 'hopper'
  | 'carafe'
  | 'milk'
  | 'foam';

export interface Feature {
  id: string;
  tag: string;
  title: string;
  description: string;
  cta: string;
  highlight: HighlightTarget;
  /** Power the machine on (if off) before running the actions. */
  powerOn: boolean;
  actions: MachineAction[];
}

export const FEATURES: readonly Feature[] = [
  {
    id: 'display',
    tag: '3.5" TFT DISPLAY',
    title: 'Full-touch colour display',
    description: 'Every recipe and setting is one tap away on the angled 3.5" touchscreen.',
    cta: 'Wake the display',
    highlight: 'display',
    powerOn: true,
    actions: [],
  },
  {
    id: 'aroma',
    tag: '5-LEVEL AROMA',
    title: 'Dial in the intensity',
    description: 'Five aroma levels grind from 7 g up to 14 g of fresh coffee per cup.',
    cta: 'Set aroma to 5',
    highlight: 'aroma',
    powerOn: true,
    actions: [{ type: 'selectRecipe', recipeId: 'coffee' }, { type: 'setAroma', aroma: 5 }],
  },
  {
    id: 'water',
    tag: 'WATER VOLUME',
    title: 'Your cup, your length',
    description: 'Set the water in 10 ml steps, from a 20 ml ristretto-style shot to a 250 ml mug.',
    cta: 'Try a Long Coffee',
    highlight: 'water',
    powerOn: true,
    actions: [{ type: 'selectRecipe', recipeId: 'longCoffee' }],
  },
  {
    id: 'extra-shot',
    tag: 'EXTRA SHOT',
    title: 'One more, built in',
    description: 'Add one more shot on top — more coffee, more body and a fuller cup (+7 g, +25 ml).',
    cta: 'Add an extra shot',
    highlight: 'extraShot',
    powerOn: true,
    actions: [{ type: 'selectRecipe', recipeId: 'coffee' }, { type: 'setExtraShot', value: true }],
  },
  {
    id: 'temperature',
    tag: 'WATER TEMP',
    title: 'Standard or high heat',
    description: 'Brew hotter for darker roasts and a roastier edge, or keep it standard and smooth.',
    cta: 'Switch to high',
    highlight: 'temperature',
    powerOn: true,
    actions: [{ type: 'setTemperature', temperature: 'high' }],
  },
  {
    id: 'doppio',
    tag: 'DOPPIO+',
    title: 'Double, and then some',
    description: 'A bigger grind for an intense, full-bodied double espresso in one touch.',
    cta: 'Select Doppio+',
    highlight: 'display',
    powerOn: true,
    actions: [{ type: 'selectRecipe', recipeId: 'doppio' }],
  },
  {
    id: 'rinse',
    tag: 'AUTO-RINSE',
    title: 'A clean start, every start',
    description: 'At power-on the thermoblock heats up and rinses the spouts with 40 ml of water.',
    cta: 'Run warm-up',
    highlight: 'spouts',
    powerOn: true,
    actions: [],
  },
  {
    id: 'capacity',
    tag: '1.9 L · 250 G',
    title: 'Big tank, big hopper',
    description: 'A 1.9 L water tank and 250 g bean hopper mean fewer refills between cups.',
    cta: 'Show the tank',
    highlight: 'tank',
    powerOn: false,
    actions: [],
  },

  // ---------- Phase 2: LatteCrema Hot ----------
  {
    id: 'lattecrema',
    tag: 'LATTECREMA HOT',
    title: 'Silky milk, one touch',
    description: 'The LatteCrema system froths fresh milk straight into the cup for a cappuccino in a single tap.',
    cta: 'Make a Cappuccino',
    highlight: 'carafe',
    powerOn: true,
    actions: [{ type: 'selectRecipe', recipeId: 'cappuccino' }],
  },
  {
    id: 'foam',
    tag: '3 FOAM LEVELS',
    title: 'Dense, creamy or light',
    description: 'Turn the foam dial from a thick, airy cap to silky microfoam — the foam layer in the cup follows.',
    cta: 'Try dense foam',
    highlight: 'foam',
    powerOn: true,
    actions: [{ type: 'selectRecipe', recipeId: 'latteMacchiato' }, { type: 'setFoam', foam: 'dense' }],
  },
  {
    id: 'milk-volume',
    tag: 'MILK VOLUME',
    title: 'From cortado to latte',
    description: 'Set exactly how much milk goes in, in 10 ml steps, on top of your chosen coffee strength.',
    cta: 'Try a Flat White',
    highlight: 'milk',
    powerOn: true,
    actions: [{ type: 'selectRecipe', recipeId: 'flatWhite' }],
  },
  {
    id: 'carafe',
    tag: 'DETACHABLE CARAFE',
    title: 'Straight from the fridge',
    description: 'Unplug the milk carafe and store it cold between drinks; black coffee keeps brewing without it.',
    cta: 'Show the carafe',
    highlight: 'carafe',
    powerOn: false,
    actions: [],
  },
];
