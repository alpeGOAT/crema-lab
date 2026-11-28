import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import type { HighlightTarget } from '../data/features';
import { getRecipe } from '../data/recipes';
import {
  WARMUP_DURATION_MS,
  createInitialState,
  getBrewBlocker,
  getBrewDurationMs,
  machineReducer,
} from '../simulation';
import type { MachineAction } from '../simulation';

export type DisplayView = 'menu' | 'customize';
/** Which settings page the customize screen shows for milk drinks. */
export type SettingsTab = 'coffee' | 'milk';

const COFFEE_ACTIONS: ReadonlySet<MachineAction['type']> = new Set([
  'setAroma',
  'setWater',
  'setTemperature',
  'setExtraShot',
]);
const MILK_ACTIONS: ReadonlySet<MachineAction['type']> = new Set(['setMilk', 'setFoam']);

const TICK_MS = 50;
const HIGHLIGHT_MS = 2800;

export function useCoffeeMachine() {
  const [state, rawDispatch] = useReducer(machineReducer, undefined, createInitialState);
  const [view, setView] = useState<DisplayView>('menu');
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('coffee');
  const [highlight, setHighlight] = useState<HighlightTarget | null>(null);
  const pending = useRef<MachineAction[]>([]);
  const highlightTimer = useRef<number | undefined>(undefined);

  const dispatch = useCallback((action: MachineAction) => {
    if (action.type === 'selectRecipe') {
      setView('customize');
      // Milk drinks open on their milk settings — that's what's new about them.
      setSettingsTab(getRecipe(action.recipeId).milk ? 'milk' : 'coffee');
    } else if (COFFEE_ACTIONS.has(action.type)) {
      setView('customize');
      setSettingsTab('coffee');
    } else if (MILK_ACTIONS.has(action.type)) {
      setView('customize');
      setSettingsTab('milk');
    } else if (action.type === 'power') {
      setView('menu');
    }
    rawDispatch(action);
  }, []);

  // Drive warming / brewing progress from a timer; the reducer itself stays pure.
  const { status, params } = state;
  useEffect(() => {
    if (status !== 'warming' && status !== 'brewing') return;
    const duration = status === 'warming' ? WARMUP_DURATION_MS : getBrewDurationMs(params);
    const start = performance.now();
    const id = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - start) / duration);
      rawDispatch({ type: 'tick', progress: p });
      if (p >= 1) {
        window.clearInterval(id);
        rawDispatch({ type: status === 'warming' ? 'warmupComplete' : 'brewComplete' });
      }
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [status, params]);

  // Flush actions queued while the machine was warming up.
  useEffect(() => {
    if (status !== 'ready' || pending.current.length === 0) return;
    const queued = pending.current;
    pending.current = [];
    queued.forEach(dispatch);
  }, [status, dispatch]);

  useEffect(() => () => window.clearTimeout(highlightTimer.current), []);

  const flash = useCallback((target: HighlightTarget) => {
    window.clearTimeout(highlightTimer.current);
    setHighlight(target);
    highlightTimer.current = window.setTimeout(() => setHighlight(null), HIGHLIGHT_MS);
  }, []);

  /** Run actions now if possible, otherwise power on and queue them until ready. */
  const runWhenReady = useCallback(
    (actions: MachineAction[], powerOn: boolean) => {
      if (status === 'off') {
        if (!powerOn) return;
        pending.current = actions;
        dispatch({ type: 'power' });
      } else if (status === 'warming') {
        pending.current = actions;
      } else if (status !== 'brewing') {
        actions.forEach(dispatch);
      }
    },
    [status, dispatch],
  );

  return {
    state,
    view,
    settingsTab,
    setSettingsTab,
    setView,
    highlight,
    flash,
    dispatch,
    runWhenReady,
    blocker: getBrewBlocker(state),
  };
}

export type CoffeeMachineApi = ReturnType<typeof useCoffeeMachine>;
