export interface RmcTransitAgeStatus {
  transitMins: number;
  unit: 'mins';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Tracks elapsed time from plant batching to hopper discharge.
 */
export function evaluateRmcTransitAge(value: number): RmcTransitAgeStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('transitMins must be a non-negative finite number');
  }
  if (value >= 95) {
    return { transitMins: value, unit: 'mins', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 75) {
    return { transitMins: value, unit: 'mins', severity: 'WARNING', actionRequired: false };
  }
  return { transitMins: value, unit: 'mins', severity: 'NORMAL', actionRequired: false };
}
