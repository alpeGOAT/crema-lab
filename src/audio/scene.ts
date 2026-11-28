import { getBrewStage } from '../simulation';
import type { MachineState, MachineStatus } from '../simulation';

/**
 * Pure mapping from machine state to the sounds that should be playing — no Web Audio here,
 * so it is unit-testable. Modelled on how a bean-to-cup machine of the Magnifica Plus type
 * sounds in use: chime on power-on, heater hum, pump buzz + trickle during auto-rinse;
 * grinder whir → brew-unit clunk → vibration-pump buzz + pour while brewing; steam hiss for milk.
 */

export type LoopName = 'heater' | 'pump' | 'pour' | 'grinder' | 'froth';

export interface SoundScene {
  /** Continuous layers and their intensity (0..1). */
  loops: Partial<Record<LoopName, number>>;
  /** 0..1 liquid level in the cup — raises the pitch of the pour as it fills. */
  pourLevel: number;
}

export type OneShot = 'powerOn' | 'powerOff' | 'ready' | 'clunk' | 'done';

export function sceneFor(state: MachineState): SoundScene {
  const { status, progress } = state;

  if (status === 'warming') {
    // First heat up, then auto-rinse water through the spouts into the drip tray.
    return progress < 0.55
      ? { loops: { heater: 1 }, pourLevel: 0 }
      : { loops: { heater: 0.6, pump: 0.8, pour: 0.7 }, pourLevel: 0.05 };
  }

  if (status === 'brewing' && state.activeBrew) {
    const brew = state.activeBrew;
    const pourLevel = progress * brew.fillRatio;
    switch (getBrewStage(brew, progress)) {
      case 'grinding':
        return { loops: { grinder: 1 }, pourLevel };
      case 'preInfusion':
        return { loops: { pump: 0.6, pour: 0.35 }, pourLevel };
      case 'extracting':
        return { loops: { pump: 1, pour: 0.9 }, pourLevel };
      case 'frothing':
        return { loops: { froth: 1, pump: 0.4, pour: 0.6 }, pourLevel };
      case 'hotWater':
        return { loops: { pump: 0.8, pour: 1 }, pourLevel };
    }
  }

  return { loops: {}, pourLevel: 0 };
}

/** Short cues fired on lifecycle transitions. */
export function oneShotsFor(prev: MachineStatus, next: MachineStatus): OneShot[] {
  if (prev === next) return [];
  if (next === 'off') return prev === 'off' ? [] : ['powerOff'];
  if (prev === 'off' && next === 'warming') return ['powerOn'];
  if (prev === 'warming' && next === 'ready') return ['ready'];
  if (next === 'brewing') return ['clunk'];
  if (prev === 'brewing' && next === 'done') return ['clunk', 'done'];
  return [];
}
