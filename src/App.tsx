import { useCallback, useRef } from 'react';
import { BrewReport } from './components/showcase/BrewReport';
import { FeatureGrid } from './components/showcase/FeatureGrid';
import { Hero } from './components/showcase/Hero';
import { RecipeList } from './components/showcase/RecipeList';
import { TopChrome } from './components/showcase/SiteHeader';
import { SiteFooter, SpecsBand } from './components/showcase/SpecsBand';
import type { Feature } from './data/features';
import { useCoffeeMachine } from './hooks/useCoffeeMachine';
import { useMachineSounds } from './hooks/useMachineSounds';
import { scrollToElement, useSmoothScroll } from './hooks/useSmoothScroll';
import type { RecipeId } from './simulation';

function scrollToMachine() {
  const machine = document.getElementById('machine');
  if (machine) scrollToElement(machine, 'center');
}

export default function App() {
  const machine = useCoffeeMachine();
  const { runWhenReady, flash } = machine;
  const contentRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  useSmoothScroll(contentRef, spacerRef);
  const sound = useMachineSounds(machine.state);

  const powerOnAndShow = useCallback(() => {
    runWhenReady([], true);
    flash('display');
    scrollToMachine();
  }, [runWhenReady, flash]);

  const tryFeature = useCallback(
    (feature: Feature) => {
      flash(feature.highlight);
      runWhenReady(feature.actions, feature.powerOn);
      scrollToMachine();
    },
    [runWhenReady, flash],
  );

  const selectRecipe = useCallback(
    (recipeId: RecipeId) => {
      flash('display');
      runWhenReady([{ type: 'selectRecipe', recipeId }], true);
      scrollToMachine();
    },
    [runWhenReady, flash],
  );

  return (
    <>
      <a
        href="#machine"
        className="sr-only z-50 rounded bg-brand px-4 py-2 text-oat focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to the simulator
      </a>
      <TopChrome onBrew={powerOnAndShow} />
      {/* Smooth-scroll layer: pinned and eased by useSmoothScroll; the spacer keeps native scroll height. */}
      <div ref={contentRef} className="pt-[var(--chrome-h,116px)]">
        <main>
          <Hero machine={machine} onPrimary={powerOnAndShow} sound={sound} />
          <BrewReport machine={machine} onGoToMachine={powerOnAndShow} />
          <FeatureGrid onTry={tryFeature} />
          <RecipeList selected={machine.state.params.recipeId} onSelect={selectRecipe} />
          <SpecsBand />
        </main>
        <SiteFooter />
      </div>
      <div ref={spacerRef} aria-hidden="true" />
    </>
  );
}
