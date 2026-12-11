export interface SlabDeflectionMmStatus {
  deflectionMm: number;
  unit: 'mm';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Monitors structural slab deflection post stressing removal.
 */
export function evaluateSlabDeflectionMm(value: number): SlabDeflectionMmStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('deflectionMm must be a non-negative finite number');
  }
  if (value >= 22) {
    return { deflectionMm: value, unit: 'mm', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 14) {
    return { deflectionMm: value, unit: 'mm', severity: 'WARNING', actionRequired: false };
  }
  return { deflectionMm: value, unit: 'mm', severity: 'NORMAL', actionRequired: false };
}
