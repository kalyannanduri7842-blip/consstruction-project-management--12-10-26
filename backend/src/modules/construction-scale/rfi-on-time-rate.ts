export interface RfiOnTimeRateKpi {
  timelyRfis: number;
  totalRfis: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures percentage of RFIs answered inside contract SLA days.
 */
export function computeRfiOnTimeRate(timelyRfis: number, totalRfis: number): RfiOnTimeRateKpi {
  if (timelyRfis < 0 || totalRfis <= 0) {
    throw new Error('timelyRfis must be non-negative and totalRfis strictly positive');
  }
  const ratePct = Number(((timelyRfis / totalRfis) * 100).toFixed(2));
  return {
    timelyRfis,
    totalRfis,
    ratePct,
    meetsTarget: ratePct >= 90,
  };
}
