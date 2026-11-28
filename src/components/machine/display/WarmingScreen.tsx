import { ProgressBar } from './shared';

export function WarmingScreen({ progress }: { progress: number }) {
  const rinsing = progress >= 0.55;
  return (
    <div className="screen-in flex h-full flex-col justify-center gap-[0.7em] px-[0.4em]">
      <p className="font-mono text-[0.7em] tracking-[0.18em] text-crema uppercase">
        {rinsing ? 'Auto-rinse' : 'Heating thermoblock'}
      </p>
      <p className="text-[1.6em] leading-none font-semibold tracking-tight">
        {rinsing ? 'Rinsing spouts…' : 'Warming up…'}
      </p>
      <ProgressBar value={progress} label="Warm-up progress" />
      <p className="font-mono text-[0.72em] text-white/50" aria-live="polite">
        {Math.round(progress * 100)}% · controls unlock when ready
      </p>
    </div>
  );
}
