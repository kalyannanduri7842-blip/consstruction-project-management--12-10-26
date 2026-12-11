export interface BoqLineOverrunStatus {
  overrunPct: number;
  unit: '%';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Flags BOQ items crossing sanctioned tender quantities.
 */
export function evaluateBoqLineOverrun(value: number): BoqLineOverrunStatus {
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
