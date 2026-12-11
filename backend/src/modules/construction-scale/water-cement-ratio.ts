export interface WaterCementRatioStatus {
  wcRatioPct: number;
  unit: '%';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Prevents excess site water addition weakening concrete durability.
 */
export function evaluateWaterCementRatio(value: number): WaterCementRatioStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('wcRatioPct must be a non-negative finite number');
  }
  if (value >= 55) {
    return { wcRatioPct: value, unit: '%', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 48) {
    return { wcRatioPct: value, unit: '%', severity: 'WARNING', actionRequired: false };
  }
  return { wcRatioPct: value, unit: '%', severity: 'NORMAL', actionRequired: false };
}
