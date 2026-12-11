export interface NcrClosureAgingKpi {
  closedOnTimeNcrs: number;
  totalNcrs: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures quality NCRs resolved within 7 calendar days.
 */
export function computeNcrClosureAging(closedOnTimeNcrs: number, totalNcrs: number): NcrClosureAgingKpi {
  if (closedOnTimeNcrs < 0 || totalNcrs <= 0) {
    throw new Error('closedOnTimeNcrs must be non-negative and totalNcrs strictly positive');
  }
  const ratePct = Number(((closedOnTimeNcrs / totalNcrs) * 100).toFixed(2));
  return {
    closedOnTimeNcrs,
    totalNcrs,
    ratePct,
    meetsTarget: ratePct >= 90,
  };
}
