export interface CashflowCollectionEffKpi {
  collectedInr: number;
  certifiedInr: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks cumulative client collections vs certified RA receivables.
 */
export function computeCashflowCollectionEff(collectedInr: number, certifiedInr: number): CashflowCollectionEffKpi {
  if (collectedInr < 0 || certifiedInr <= 0) {
    throw new Error('collectedInr must be non-negative and certifiedInr strictly positive');
  }
  const ratePct = Number(((collectedInr / certifiedInr) * 100).toFixed(2));
  return {
    collectedInr,
    certifiedInr,
    ratePct,
    meetsTarget: ratePct >= 92,
  };
}
