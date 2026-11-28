import { getRecipe } from '../../data/recipes';
import type { CoffeeMachineApi } from '../../hooks/useCoffeeMachine';
import { computeBrewResult } from '../../simulation';
import { CoffeeMachine } from '../machine/CoffeeMachine';
import { SoundToggle } from '../machine/SoundToggle';
import { STATUS_LABEL, formatRatio } from './format';
import { LifecycleFlow } from './LifecycleFlow';
import { RevealHeading } from './RevealHeading';
import { Button, Container } from './ui';

interface HeroProps {
  machine: CoffeeMachineApi;
  onPrimary: () => void;
  sound: { enabled: boolean; playing: boolean; toggle: () => void };
}

function LiveReadout({ machine }: { machine: CoffeeMachineApi }) {
  const { state } = machine;
  const planned = computeBrewResult(state.params);
  const cells = [
    ['Status', STATUS_LABEL[state.status]],
    ['Recipe', getRecipe(state.params.recipeId).name],
    ['Coffee', planned.coffeeG ? `${planned.coffeeG} g` : '—'],
    ['Water', planned.milkMl ? `${planned.waterMl} + ${planned.milkMl} milk` : `${planned.waterMl} ml`],
    ['Ratio', formatRatio(planned.ratio)],
  ];
  return (
    <dl
      aria-live="polite"
      className="mt-14 grid grid-cols-3 gap-x-6 gap-y-4 border-t border-oat-line pt-5 sm:grid-cols-5"
    >
      {cells.map(([k, v]) => (
        <div key={k}>
          <dt className="font-mono text-[11px] tracking-[0.08em] text-muted uppercase">{k}</dt>
          <dd className="mt-1 text-[17px] tracking-[-0.01em]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Hero({ machine, onPrimary, sound }: HeroProps) {
  const off = machine.state.status === 'off';
  return (
    <section id="top" aria-labelledby="hero-title" className="overflow-hidden pt-8 md:pt-10">
      <LifecycleFlow state={machine.state} />
      <Container className="grid gap-14 pt-8 pb-20 lg:pt-0 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end lg:gap-10 lg:pb-28">
        <div className="lg:pb-6">
          <RevealHeading
            as="h1"
            id="hero-title"
            lines={['The barista,', 'built in']}
            delay={250}
            className="text-[clamp(3.4rem,7.6vw,7.25rem)] leading-[0.92] font-medium tracking-[-0.05em]"
          />
          <p className="mt-8 max-w-[33rem] text-[1.25rem] leading-[1.35] tracking-[-0.01em]">
            A live, in-browser simulation of the Magnifica Plus bean-to-cup machine. Power it on, pick anything from
            an espresso to a layered latte macchiato, tune aroma, water and milk foam, and watch every cup pour in real time.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-4">
            <Button onClick={onPrimary}>{off ? 'Power on the machine' : 'Choose a drink'}</Button>
            <a href="#features" className="text-[17px] transition-colors hover:text-brand">
              See how it works
            </a>
          </div>
          <LiveReadout machine={machine} />
        </div>
        <div className="relative isolate mx-auto w-full max-w-[460px] lg:mr-0">
          <div
            aria-hidden="true"
            className="absolute inset-x-[8%] top-[12%] bottom-[6%] -z-10 rounded-[40%] bg-[radial-gradient(closest-side,rgb(250_104_56/0.16),transparent)] blur-2xl"
          />
          <CoffeeMachine api={machine} />
          <SoundToggle enabled={sound.enabled} playing={sound.playing} onToggle={sound.toggle} />
        </div>
      </Container>
    </section>
  );
}
