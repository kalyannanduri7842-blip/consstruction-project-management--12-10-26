export interface RebarWastageRateStatus {
  scrapPct: number;
  unit: '%';
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  actionRequired: boolean;
}

/**
 * Monitors cut-and-bend rebar scrap ratios against BBS estimates.
 */
export function evaluateRebarWastageRate(value: number): RebarWastageRateStatus {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('scrapPct must be a non-negative finite number');
  }
  if (value >= 5) {
    return { scrapPct: value, unit: '%', severity: 'CRITICAL', actionRequired: true };
  }
  if (value >= 3) {
    return { scrapPct: value, unit: '%', severity: 'WARNING', actionRequired: false };
  }
  return { scrapPct: value, unit: '%', severity: 'NORMAL', actionRequired: false };
}
