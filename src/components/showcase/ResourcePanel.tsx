import type { CoffeeMachineApi } from '../../hooks/useCoffeeMachine';
import {
  BEAN_HOPPER_CAPACITY_G,
  LOW_BEANS_THRESHOLD_G,
  LOW_MILK_THRESHOLD_ML,
  LOW_WATER_THRESHOLD_ML,
  MILK_CARAFE_CAPACITY_ML,
  WATER_TANK_CAPACITY_ML,
} from '../../simulation';
import type { MachineAction } from '../../simulation';

interface GaugeRowProps {
  label: string;
  value: number;
  capacity: number;
  unit: string;
  low: boolean;
  barClass: string;
  refill: MachineAction;
  disabled: boolean;
  dispatch: (action: MachineAction) => void;
}

function GaugeRow({ label, value, capacity, unit, low, barClass, refill, disabled, dispatch }: GaugeRowProps) {
  const full = value >= capacity;
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2.5">
      <div className="flex items-baseline gap-3">
        <span className="text-[17px]">{label}</span>
        {low && (
          <span className="rounded-full bg-error px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-error-ink uppercase">
            Low
          </span>
        )}
      </div>
      <span className="justify-self-end font-mono text-[13px] text-ink-soft tabular-nums">
        {Math.round(value).toLocaleString('en-US')} / {capacity.toLocaleString('en-US')} {unit}
      </span>
      <div
        role="meter"
        aria-label={`${label} level`}
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-valuenow={Math.round(value)}
        className="h-2 overflow-hidden rounded-full bg-oat-dark"
      >
        <div className={`h-full rounded-full transition-[width] duration-500 ${barClass}`} style={{ width: `${(value / capacity) * 100}%` }} />
      </div>
      <button
        type="button"
        onClick={() => dispatch(refill)}
        disabled={disabled || full}
        className="w-16 justify-self-end rounded-[6px] border border-ink/70 py-1.5 text-[14px] leading-none transition-colors hover:bg-ink hover:text-oat disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ink"
      >
        {full ? 'Full' : 'Refill'}
      </button>
    </div>
  );
}

export function ResourcePanel({ machine }: { machine: CoffeeMachineApi }) {
  const { resources, status, carafeAttached } = machine.state;
  const brewing = status === 'brewing';
  return (
    <div className="space-y-6 rounded-[10px] border border-oat-line p-6">
      <p className="font-mono text-[11px] tracking-[0.1em] text-muted uppercase">Supplies</p>
      <GaugeRow
        label="Water tank"
        value={resources.waterMl}
        capacity={WATER_TANK_CAPACITY_ML}
        unit="ml"
        low={resources.waterMl < LOW_WATER_THRESHOLD_ML}
        barClass="bg-brand"
        refill={{ type: 'refillWater' }}
        disabled={brewing}
        dispatch={machine.dispatch}
      />
      <GaugeRow
        label="Bean hopper"
        value={resources.beansG}
        capacity={BEAN_HOPPER_CAPACITY_G}
        unit="g"
        low={resources.beansG < LOW_BEANS_THRESHOLD_G}
        barClass="bg-[#7a4a26]"
        refill={{ type: 'refillBeans' }}
        disabled={brewing}
        dispatch={machine.dispatch}
      />
      <div className="space-y-3">
        <GaugeRow
          label="Milk carafe"
          value={resources.milkMl}
          capacity={MILK_CARAFE_CAPACITY_ML}
          unit="ml"
          low={resources.milkMl < LOW_MILK_THRESHOLD_ML}
          barClass="bg-[#d9c7a8]"
          refill={{ type: 'refillMilk' }}
          disabled={brewing}
          dispatch={machine.dispatch}
        />
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-[12px] tracking-[0.06em] text-muted uppercase">
            LatteCrema carafe · {carafeAttached ? 'attached' : 'in the fridge'}
          </span>
          <button
            type="button"
            onClick={() => machine.dispatch({ type: 'setCarafe', attached: !carafeAttached })}
            disabled={brewing}
            aria-pressed={carafeAttached}
            className="w-16 rounded-[6px] border border-ink/70 py-1.5 text-[14px] leading-none transition-colors hover:bg-ink hover:text-oat disabled:cursor-not-allowed disabled:opacity-35"
          >
            {carafeAttached ? 'Detach' : 'Attach'}
          </button>
        </div>
      </div>
    </div>
  );
}
