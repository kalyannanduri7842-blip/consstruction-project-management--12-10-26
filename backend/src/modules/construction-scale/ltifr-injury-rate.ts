export interface LtifrInjuryRateStatus {
  ltifr: number;
  unit: 'per_1M_hrs';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Escalates HSE stand-downs when project LTIFR spikes.
 */
export function evaluateLtifrInjuryRate(value: number): LtifrInjuryRateStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('ltifr must be a non-negative finite number');
  }
  if (value >= 2.0) {
    return { ltifr: value, unit: 'per_1M_hrs', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 1.2) {
    return { ltifr: value, unit: 'per_1M_hrs', severity: 'WARNING', actionRequired: false };
  }
  return { ltifr: value, unit: 'per_1M_hrs', severity: 'NORMAL', actionRequired: false };
}
