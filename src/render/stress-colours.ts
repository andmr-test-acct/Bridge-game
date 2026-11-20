// Live stress colours in Test mode (REQUIREMENTS §5): each member is banded by its
// utilisation. The thresholds are configuration, so balancing can change them.

export interface StressThresholds {
  /** Utilisation at which a member turns from ok to warn. */
  warn: number;
  /** Utilisation above which a member is in danger. */
  danger: number;
}

export type StressBand = 'ok' | 'warn' | 'danger';

export const STRESS_THRESHOLDS: StressThresholds = { warn: 0.6, danger: 0.9 };

export const STRESS_COLOURS: Record<StressBand, string> = {
  ok: '#43a047',
  warn: '#fbc02d',
  danger: '#e53935',
};

/** Colour for members that have broken. */
export const BROKEN_COLOUR = '#8d6e63';

/** ok below `warn`, warn from `warn` up to and including `danger`, danger above. */
export function stressBand(utilisation: number, t: StressThresholds = STRESS_THRESHOLDS): StressBand {
  if (utilisation > t.danger) return 'danger';
  if (utilisation >= t.warn) return 'warn';
  return 'ok';
}
