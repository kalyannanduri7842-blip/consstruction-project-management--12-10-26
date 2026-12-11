export interface CostVariancePctStatus {
  overrunPct: number;
  unit: '%';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Alerts package controllers when AC exceeds EV significantly.
 */
export function evaluateCostVariancePct(value: number): CostVariancePctStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('overrunPct must be a non-negative finite number');
  }
  if (value >= 15) {
    return { overrunPct: value, unit: '%', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 8) {
    return { overrunPct: value, unit: '%', severity: 'WARNING', actionRequired: false };
  }
  return { overrunPct: value, unit: '%', severity: 'NORMAL', actionRequired: false };
}
