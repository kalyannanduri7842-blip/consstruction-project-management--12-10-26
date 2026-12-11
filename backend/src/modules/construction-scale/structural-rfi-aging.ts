export interface StructuralRfiAgingStatus {
  ageDays: number;
  unit: 'days';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Flags overdue consultant drawing clarifications delaying pours.
 */
export function evaluateStructuralRfiAging(value: number): StructuralRfiAgingStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('ageDays must be a non-negative finite number');
  }
  if (value >= 7) {
    return { ageDays: value, unit: 'days', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 4) {
    return { ageDays: value, unit: 'days', severity: 'WARNING', actionRequired: false };
  }
  return { ageDays: value, unit: 'days', severity: 'NORMAL', actionRequired: false };
}
