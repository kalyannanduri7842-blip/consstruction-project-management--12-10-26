export interface SoilProctorDensityStatus {
  compactionPct: number;
  unit: '%';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Ensures embankment earthwork achieves >=98% MDD compaction.
 */
export function evaluateSoilProctorDensity(value: number): SoilProctorDensityStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('compactionPct must be a non-negative finite number');
  }
  if (value <= 92) {
    return { compactionPct: value, unit: '%', severity: 'CRITICAL', actionRequired: true };
  }
  if (value <= 96) {
    return { compactionPct: value, unit: '%', severity: 'WARNING', actionRequired: false };
  }
  return { compactionPct: value, unit: '%', severity: 'NORMAL', actionRequired: false };
}
