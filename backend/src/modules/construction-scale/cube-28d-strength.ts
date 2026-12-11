export interface Cube28dStrengthStatus {
  strengthMpa: number;
  unit: 'MPa';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Monitors 28-day crushed concrete cube MPa under IS 456 thresholds.
 */
export function evaluateCube28dStrength(value: number): Cube28dStrengthStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('strengthMpa must be a non-negative finite number');
  }
  if (value <= 28) {
    return { strengthMpa: value, unit: 'MPa', severity: 'CRITICAL', actionRequired: true };
  }
  if (value <= 33) {
    return { strengthMpa: value, unit: 'MPa', severity: 'WARNING', actionRequired: false };
  }
  return { strengthMpa: value, unit: 'MPa', severity: 'NORMAL', actionRequired: false };
}
