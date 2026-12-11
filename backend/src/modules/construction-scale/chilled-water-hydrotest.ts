export interface ChilledWaterHydrotestStatus {
  dropPct: number;
  unit: '%';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Detects pinhole weld leaks during 24h pressurized riser tests.
 */
export function evaluateChilledWaterHydrotest(value: number): ChilledWaterHydrotestStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('dropPct must be a non-negative finite number');
  }
  if (value >= 7) {
    return { dropPct: value, unit: '%', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 3) {
    return { dropPct: value, unit: '%', severity: 'WARNING', actionRequired: false };
  }
  return { dropPct: value, unit: '%', severity: 'NORMAL', actionRequired: false };
}
