import type { ReactNode } from 'react';
import type { BrewBlocker, MachineAction } from '../../../simulation';

export function ScreenHeader({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-[0.5em] border-b border-white/10 pb-[0.45em]">
      <div className="flex min-w-0 items-center gap-[0.4em] font-semibold">{children}</div>
      {right && <div className="shrink-0 font-mono text-[0.72em] text-white/55">{right}</div>}
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className="h-[0.38em] w-full overflow-hidden rounded-full bg-white/10"
    >
      <div className="h-full rounded-full bg-crema" style={{ width: `${value * 100}%` }} />
    </div>
  );
}

export const screenButton =
  'rounded-[0.5em] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-hover';

export const hl = (active: boolean) => (active ? 'hl-pulse rounded-[0.5em]' : '');

/** Pill-style segmented control used for tabs and the temperature / foam pickers. */
export function TabSwitch<T extends string>({
  label,
  value,
  options,
  onChange,
  size = 'sm',
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (v: T) => void;
  size?: 'sm' | 'md';
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-[0.5em] bg-white/[0.06] p-[0.15em] font-sans">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`${screenButton} ${size === 'sm' ? 'px-[0.55em] py-[0.15em] text-[1em]' : 'px-[0.6em] py-[0.2em] text-[0.78em]'} ${
            o.value === value ? 'bg-white text-screen' : 'text-white/70 hover:text-white'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** How the display offers to fix whatever is blocking a brew. */
export const BLOCKER_FIX: Record<BrewBlocker, { label: string; action: MachineAction }> = {
  noWater: { label: 'Fill water tank', action: { type: 'refillWater' } },
  noBeans: { label: 'Fill bean hopper', action: { type: 'refillBeans' } },
  noCarafe: { label: 'Attach milk carafe', action: { type: 'setCarafe', attached: true } },
  noMilk: { label: 'Refill milk carafe', action: { type: 'refillMilk' } },
};
