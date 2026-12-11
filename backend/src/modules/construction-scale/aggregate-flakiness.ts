export interface AggregateFlakinessStatus {
  flakinessPct: number;
  unit: '%';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Flags poorly shaped basalt aggregates degrading mix workability.
 */
export function evaluateAggregateFlakiness(value: number): AggregateFlakinessStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('flakinessPct must be a non-negative finite number');
  }
  if (value >= 35) {
    return { flakinessPct: value, unit: '%', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 25) {
    return { flakinessPct: value, unit: '%', severity: 'WARNING', actionRequired: false };
  }
  return { flakinessPct: value, unit: '%', severity: 'NORMAL', actionRequired: false };
}
