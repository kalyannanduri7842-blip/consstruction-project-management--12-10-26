export interface CementStorageAgeStatus {
  ageDays: number;
  unit: 'days';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Flags aged cement silos or bags requiring fineness re-testing.
 */
export function evaluateCementStorageAge(value: number): CementStorageAgeStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('ageDays must be a non-negative finite number');
  }
  if (value >= 90) {
    return { ageDays: value, unit: 'days', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 75) {
    return { ageDays: value, unit: 'days', severity: 'WARNING', actionRequired: false };
  }
  return { ageDays: value, unit: 'days', severity: 'NORMAL', actionRequired: false };
}
