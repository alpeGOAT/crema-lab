import { useCallback, useEffect, useRef, useState } from 'react';
import { MachineSound } from '../audio/MachineSound';
import { oneShotsFor, sceneFor } from '../audio/scene';
import type { MachineState } from '../simulation';

const STORAGE_KEY = 'crema-lab:sound';

function readPref(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

/**
 * Plays the machine's sounds from its state. Audio starts only after a user gesture
 * (browser autoplay rules) and can be muted; the preference is remembered per browser.
 */
export function useMachineSounds(state: MachineState) {
  const engine = useRef<MachineSound | null>(null);
  const [enabled, setEnabled] = useState(readPref);
  const enabledRef = useRef(enabled);
  const prevStatus = useRef(state.status);

  // Unlock audio on the first interaction (the power-button click counts).
  useEffect(() => {
    const unlock = () => {
      if (!enabledRef.current) return;
      engine.current ??= new MachineSound();
      engine.current.unlock();
    };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
    return () => {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      engine.current?.dispose();
      engine.current = null;
    };
  }, []);

  // Follow the machine: lifecycle cues + continuous layers.
  useEffect(() => {
    const sound = engine.current;
    const prev = prevStatus.current;
    prevStatus.current = state.status;
    if (!sound || !enabled) return;
    oneShotsFor(prev, state.status).forEach((cue) => sound.play(cue));
    sound.apply(sceneFor(state));
  }, [state, enabled]);

  const toggle = useCallback(() => {
    setEnabled((on) => {
      const next = !on;
      enabledRef.current = next;
      try {
        localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
      } catch {
        /* storage unavailable — keep the in-memory preference */
      }
      if (next) {
        engine.current ??= new MachineSound();
        engine.current.unlock();
      } else {
        engine.current?.apply({ loops: {}, pourLevel: 0 });
      }
      engine.current?.setMuted(!next);
      return next;
    });
  }, []);

  const playing = enabled && Object.keys(sceneFor(state).loops).length > 0;
  return { enabled, toggle, playing };
}
