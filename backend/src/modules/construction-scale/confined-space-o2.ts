export interface ConfinedSpaceO2Status {
  oxygenPct: number;
  unit: '%';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Alerts rescue watch when confined space oxygen drops critically.
 */
export function evaluateConfinedSpaceO2(value: number): ConfinedSpaceO2Status {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('oxygenPct must be a non-negative finite number');
  }
  if (value <= 19.2) {
    return { oxygenPct: value, unit: '%', severity: 'CRITICAL', actionRequired: true };
  }
  if (value <= 19.8) {
    return { oxygenPct: value, unit: '%', severity: 'WARNING', actionRequired: false };
  }
  return { oxygenPct: value, unit: '%', severity: 'NORMAL', actionRequired: false };
}
