export interface DigitalChecklistRateKpi {
  digitalPourCards: number;
  totalPours: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures pours signed off digitally vs paper-only fallback.
 */
export function computeDigitalChecklistRate(digitalPourCards: number, totalPours: number): DigitalChecklistRateKpi {
  if (digitalPourCards < 0 || totalPours <= 0) {
    throw new Error('digitalPourCards must be non-negative and totalPours strictly positive');
  }
  const ratePct = Number(((digitalPourCards / totalPours) * 100).toFixed(2));
  return {
    digitalPourCards,
    totalPours,
    ratePct,
    meetsTarget: ratePct >= 95,
  };
}
