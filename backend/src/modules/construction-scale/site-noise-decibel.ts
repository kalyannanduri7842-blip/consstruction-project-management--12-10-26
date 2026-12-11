export interface SiteNoiseDecibelStatus {
  noiseDba: number;
  unit: 'dBA';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Monitors pile-driving and jackhammer noise against municipal caps.
 */
export function evaluateSiteNoiseDecibel(value: number): SiteNoiseDecibelStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('noiseDba must be a non-negative finite number');
  }
  if (value >= 85) {
    return { noiseDba: value, unit: 'dBA', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 75) {
    return { noiseDba: value, unit: 'dBA', severity: 'WARNING', actionRequired: false };
  }
  return { noiseDba: value, unit: 'dBA', severity: 'NORMAL', actionRequired: false };
}
