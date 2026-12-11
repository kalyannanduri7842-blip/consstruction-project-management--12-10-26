export interface ReworkCostPctKpi {
  reworkCost: number;
  billedWorkValue: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Monitors non-conformance rework spend below 1.8% contract ceiling.
 */
export function computeReworkCostPct(reworkCost: number, billedWorkValue: number): ReworkCostPctKpi {
  if (reworkCost < 0 || billedWorkValue <= 0) {
    throw new Error('reworkCost must be non-negative and billedWorkValue strictly positive');
  }
  const ratePct = Number(((reworkCost / billedWorkValue) * 100).toFixed(2));
  return {
    reworkCost,
    billedWorkValue,
    ratePct,
    meetsTarget: ratePct <= 1.8,
  };
}
