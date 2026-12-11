export interface ExcavationDewaterStatus {
  headCm: number;
  unit: 'cm';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Monitors dewatering sump head levels risking slope instability.
 */
export function evaluateExcavationDewater(value: number): ExcavationDewaterStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('headCm must be a non-negative finite number');
  }
  if (value >= 60) {
    return { headCm: value, unit: 'cm', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 35) {
    return { headCm: value, unit: 'cm', severity: 'WARNING', actionRequired: false };
  }
  return { headCm: value, unit: 'cm', severity: 'NORMAL', actionRequired: false };
}
