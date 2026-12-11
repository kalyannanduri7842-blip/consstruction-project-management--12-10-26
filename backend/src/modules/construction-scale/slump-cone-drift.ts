export interface SlumpConeDriftStatus {
  slumpDeltaMm: number;
  unit: 'mm';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Monitors ready-mix concrete slump cone variance before pumping.
 */
export function evaluateSlumpConeDrift(value: number): SlumpConeDriftStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('slumpDeltaMm must be a non-negative finite number');
  }
  if (value >= 35) {
    return { slumpDeltaMm: value, unit: 'mm', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 20) {
    return { slumpDeltaMm: value, unit: 'mm', severity: 'WARNING', actionRequired: false };
  }
  return { slumpDeltaMm: value, unit: 'mm', severity: 'NORMAL', actionRequired: false };
}
