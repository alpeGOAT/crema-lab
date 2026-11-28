import { describe, expect, it } from 'vitest';
import { createInitialState, machineReducer } from '../simulation';
import type { MachineAction, MachineState } from '../simulation';
import { oneShotsFor, sceneFor } from './scene';

const run = (actions: MachineAction[], from: MachineState = createInitialState()) => actions.reduce(machineReducer, from);

describe('sound scene', () => {
  it('is silent when off or ready', () => {
    expect(sceneFor(createInitialState()).loops).toEqual({});
    expect(sceneFor(run([{ type: 'power' }, { type: 'warmupComplete' }])).loops).toEqual({});
  });

  it('heats, then rinses with pump + trickle during warm-up', () => {
    const warming = run([{ type: 'power' }]);
    expect(Object.keys(sceneFor({ ...warming, progress: 0.2 }).loops)).toEqual(['heater']);
    expect(sceneFor({ ...warming, progress: 0.8 }).loops).toHaveProperty('pump');
  });

  it('grinds first, then pumps and pours with rising level', () => {
    const brewing = run([{ type: 'power' }, { type: 'warmupComplete' }, { type: 'startBrew' }]);
    expect(Object.keys(sceneFor({ ...brewing, progress: 0.05 }).loops)).toEqual(['grinder']);
    const late = sceneFor({ ...brewing, progress: 0.9 });
    expect(late.loops).toHaveProperty('pour');
    expect(late.pourLevel).toBeGreaterThan(sceneFor({ ...brewing, progress: 0.5 }).pourLevel);
  });

  it('froths for milk drinks', () => {
    const cap = run([
      { type: 'power' },
      { type: 'warmupComplete' },
      { type: 'selectRecipe', recipeId: 'cappuccino' },
      { type: 'startBrew' },
    ]);
    expect(sceneFor({ ...cap, progress: 0.2 }).loops).toHaveProperty('froth');
  });

  it('fires lifecycle cues', () => {
    expect(oneShotsFor('off', 'warming')).toEqual(['powerOn']);
    expect(oneShotsFor('warming', 'ready')).toEqual(['ready']);
    expect(oneShotsFor('brewing', 'done')).toEqual(['clunk', 'done']);
    expect(oneShotsFor('ready', 'off')).toEqual(['powerOff']);
    expect(oneShotsFor('ready', 'ready')).toEqual([]);
  });
});
