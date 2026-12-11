export interface ScaffoldingPlumbTiltStatus {
  tiltMmPerM: number;
  unit: 'mm/m';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Flags scaffold out-of-plumb settlement defects before loading.
 */
export function evaluateScaffoldingPlumbTilt(value: number): ScaffoldingPlumbTiltStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('tiltMmPerM must be a non-negative finite number');
  }
  if (value >= 12) {
    return { tiltMmPerM: value, unit: 'mm/m', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 6) {
    return { tiltMmPerM: value, unit: 'mm/m', severity: 'WARNING', actionRequired: false };
  }
  return { tiltMmPerM: value, unit: 'mm/m', severity: 'NORMAL', actionRequired: false };
}
