export interface RmcMixTemperatureStatus {
  mixTempC: number;
  unit: 'C';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Prevents thermal cracking from overheated batch concrete.
 */
export function evaluateRmcMixTemperature(value: number): RmcMixTemperatureStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('mixTempC must be a non-negative finite number');
  }
  if (value >= 34) {
    return { mixTempC: value, unit: 'C', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 30) {
    return { mixTempC: value, unit: 'C', severity: 'WARNING', actionRequired: false };
  }
  return { mixTempC: value, unit: 'C', severity: 'NORMAL', actionRequired: false };
}
