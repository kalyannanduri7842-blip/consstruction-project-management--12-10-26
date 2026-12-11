export interface VariationBudgetCapKpi {
  approvedVos: number;
  contractContingency: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Monitors variation order spend below 5% project contingency cap.
 */
export function computeVariationBudgetCap(approvedVos: number, contractContingency: number): VariationBudgetCapKpi {
  if (approvedVos < 0 || contractContingency <= 0) {
    throw new Error('approvedVos must be non-negative and contractContingency strictly positive');
  }
  const ratePct = Number(((approvedVos / contractContingency) * 100).toFixed(2));
  return {
    approvedVos,
    contractContingency,
    ratePct,
    meetsTarget: ratePct <= 80,
  };
}
