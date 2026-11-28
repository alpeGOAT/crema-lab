import type { ReactNode } from 'react';
import type { CoffeeMachineApi } from '../../hooks/useCoffeeMachine';
import { BrewingScreen } from './display/BrewingScreen';
import { CustomizeScreen } from './display/CustomizeScreen';
import { DoneScreen } from './display/DoneScreen';
import { MenuScreen } from './display/MenuScreen';
import { WarmingScreen } from './display/WarmingScreen';
import { DISPLAY_BOX, VIEW_H, VIEW_W, pct } from './geometry';

/** The 3.5" full-touch TFT display, rendered as real HTML controls over the SVG bezel. */
export function MachineDisplay({ api }: { api: CoffeeMachineApi }) {
  const { state, view, setView, settingsTab, setSettingsTab, dispatch, blocker, highlight } = api;
  const { status } = state;
  const on = status !== 'off';

  let screen: ReactNode;
  if (status === 'off') {
    screen = (
      <p className="grid h-full place-items-center text-center font-mono text-[0.72em] tracking-[0.14em] text-white/25 uppercase">
        Tap ⏻ to power on
      </p>
    );
  } else if (status === 'warming') {
    screen = <WarmingScreen progress={state.progress} />;
  } else if (status === 'brewing' && state.activeBrew) {
    screen = <BrewingScreen brew={state.activeBrew} progress={state.progress} dispatch={dispatch} />;
  } else if (status === 'done' && state.lastResult) {
    screen = (
      <DoneScreen
        result={state.lastResult}
        blocker={blocker}
        dispatch={dispatch}
        onMenu={() => {
          dispatch({ type: 'reset' });
          setView('menu');
        }}
      />
    );
  } else if (view === 'customize') {
    screen = (
      <CustomizeScreen
        params={state.params}
        blocker={blocker}
        highlight={highlight}
        tab={settingsTab}
        onTab={setSettingsTab}
        carafeAttached={state.carafeAttached}
        milkLeftMl={state.resources.milkMl}
        dispatch={dispatch}
        onBack={() => setView('menu')}
      />
    );
  } else {
    screen = <MenuScreen selected={state.params.recipeId} dispatch={dispatch} />;
  }

  return (
    <section
      aria-label="Machine touch display"
      className={`absolute overflow-hidden rounded-[0.9em] p-[0.75em] text-white transition-[background-color,box-shadow] duration-500 ${
        on ? 'bg-screen shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08),0_0_2.4em_rgb(250_104_56/0.12)]' : 'bg-[#050506]'
      } ${highlight === 'display' ? 'hl-pulse' : ''}`}
      style={{
        left: pct(DISPLAY_BOX.x, VIEW_W),
        top: pct(DISPLAY_BOX.y, VIEW_H),
        width: pct(DISPLAY_BOX.w, VIEW_W),
        height: pct(DISPLAY_BOX.h, VIEW_H),
        fontSize: 'clamp(8.5px, 3.05cqw, 13.5px)',
      }}
    >
      {/* glass reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgb(255_255_255/0.07)_0%,transparent_38%)]"
      />
      <div className="relative h-full">{screen}</div>
    </section>
  );
}
