export interface CriticalPathSlipStatus {
  slipDays: number;
  unit: 'days';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Monitors days behind baseline finish on zero-float tasks.
 */
export function evaluateCriticalPathSlip(value: number): CriticalPathSlipStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('slipDays must be a non-negative finite number');
  }
  if (value >= 12) {
    return { slipDays: value, unit: 'days', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 5) {
    return { slipDays: value, unit: 'days', severity: 'WARNING', actionRequired: false };
  }
  return { slipDays: value, unit: 'days', severity: 'NORMAL', actionRequired: false };
}
