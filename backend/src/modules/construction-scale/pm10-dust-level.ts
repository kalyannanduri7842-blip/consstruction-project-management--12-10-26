export interface Pm10DustLevelStatus {
  pm10UgM3: number;
  unit: 'ug/m3';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Activates anti-smog water cannons when ambient dust rises.
 */
export function evaluatePm10DustLevel(value: number): Pm10DustLevelStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('pm10UgM3 must be a non-negative finite number');
  }
  if (value >= 250) {
    return { pm10UgM3: value, unit: 'ug/m3', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 150) {
    return { pm10UgM3: value, unit: 'ug/m3', severity: 'WARNING', actionRequired: false };
  }
  return { pm10UgM3: value, unit: 'ug/m3', severity: 'NORMAL', actionRequired: false };
}
