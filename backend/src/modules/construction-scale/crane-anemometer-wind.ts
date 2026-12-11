export interface CraneAnemometerWindStatus {
  windKmh: number;
  unit: 'km/h';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Detects unsafe lateral wind gusts on jib crane operations.
 */
export function evaluateCraneAnemometerWind(value: number): CraneAnemometerWindStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('windKmh must be a non-negative finite number');
  }
  if (value >= 55) {
    return { windKmh: value, unit: 'km/h', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 40) {
    return { windKmh: value, unit: 'km/h', severity: 'WARNING', actionRequired: false };
  }
  return { windKmh: value, unit: 'km/h', severity: 'NORMAL', actionRequired: false };
}
