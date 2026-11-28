import type { BrewResult, FoamLevel, MachineStatus, StrengthLevel } from '../../simulation';

export const STRENGTH_LABEL: Record<StrengthLevel, string> = {
  none: 'No coffee',
  mild: 'Mild',
  balanced: 'Balanced',
  strong: 'Strong',
  intense: 'Intense',
};

export const FOAM_LABEL: Record<FoamLevel, string> = {
  dense: 'Dense foam',
  creamy: 'Creamy foam',
  light: 'Light foam',
};

export const STATUS_LABEL: Record<MachineStatus, string> = {
  off: 'Standby',
  warming: 'Warming up',
  ready: 'Ready',
  brewing: 'Brewing',
  done: 'Cup ready',
};

export const formatRatio = (ratio: number | null) => (ratio === null ? '—' : `1:${ratio.toFixed(1)}`);

export function describeResult(result: BrewResult): string {
  const parts = [STRENGTH_LABEL[result.strength], formatRatio(result.ratio)];
  parts.push(result.foam ? FOAM_LABEL[result.foam] : `${result.temperatureC}°C`);
  return parts.filter((part) => part !== '—').join(' · ');
}
