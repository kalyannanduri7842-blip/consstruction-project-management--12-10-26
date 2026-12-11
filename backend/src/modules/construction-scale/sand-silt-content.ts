export interface SandSiltContentStatus {
  siltPct: number;
  unit: '%';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Rejects concreting sand batches exceeding silt percentage limits.
 */
export function evaluateSandSiltContent(value: number): SandSiltContentStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('siltPct must be a non-negative finite number');
  }
  if (value >= 8) {
    return { siltPct: value, unit: '%', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 5) {
    return { siltPct: value, unit: '%', severity: 'WARNING', actionRequired: false };
  }
  return { siltPct: value, unit: '%', severity: 'NORMAL', actionRequired: false };
}
