export interface Cube7dEarlyGainStatus {
  earlyMpa: number;
  unit: 'MPa';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Flags retarded concrete hydration prior to post-tensioning or striking.
 */
export function evaluateCube7dEarlyGain(value: number): Cube7dEarlyGainStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('earlyMpa must be a non-negative finite number');
  }
  if (value <= 17) {
    return { earlyMpa: value, unit: 'MPa', severity: 'CRITICAL', actionRequired: true };
  }
  if (value <= 21) {
    return { earlyMpa: value, unit: 'MPa', severity: 'WARNING', actionRequired: false };
  }
  return { earlyMpa: value, unit: 'MPa', severity: 'NORMAL', actionRequired: false };
}
