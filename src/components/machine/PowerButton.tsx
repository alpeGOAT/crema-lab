import type { MachineAction, MachineStatus } from '../../simulation';
import { POWER, VIEW_H, VIEW_W, pct } from './geometry';

interface PowerButtonProps {
  status: MachineStatus;
  highlighted: boolean;
  dispatch: (action: MachineAction) => void;
}

const RING: Record<MachineStatus, string> = {
  off: 'border-white/25 text-white/45',
  warming: 'border-amber-300 text-amber-300 led-pulse',
  ready: 'border-white text-white shadow-[0_0_12px_rgb(255_255_255/0.45)]',
  brewing: 'border-crema text-crema led-pulse',
  done: 'border-white text-white shadow-[0_0_12px_rgb(255_255_255/0.45)]',
};

export function PowerButton({ status, highlighted, dispatch }: PowerButtonProps) {
  const size = POWER.r * 2;
  return (
    <button
      type="button"
      onClick={() => dispatch({ type: 'power' })}
      aria-label={status === 'off' ? 'Power on' : 'Power off'}
      aria-pressed={status !== 'off'}
      className={`absolute grid aspect-square place-items-center rounded-full border-2 bg-[#161719] transition-colors hover:bg-[#222326] ${RING[status]} ${
        highlighted ? 'hl-pulse' : ''
      }`}
      style={{
        left: pct(POWER.cx - POWER.r, VIEW_W),
        top: pct(POWER.cy - POWER.r, VIEW_H),
        width: pct(size, VIEW_W),
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[55%]">
        <path d="M12 3v8M7 6.5a7 7 0 1 0 10 0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </button>
  );
}
