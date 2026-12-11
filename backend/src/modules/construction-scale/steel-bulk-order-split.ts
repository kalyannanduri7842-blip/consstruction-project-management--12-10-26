export interface SteelBulkOrderSplitSplit {
  millBaseCostInr: number;
  fabricationBendInr: number;
  siteFreightInr: number;
}

/**
 * Splits structural steel PO budgets into base billet, rolling margin, and freight.
 */
export function allocateSteelBulkOrderSplit(grossAmount: number): SteelBulkOrderSplitSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const millBaseCostInr = Number((grossAmount * (76 / 100)).toFixed(2));
  const fabricationBendInr = Number((grossAmount * (16 / 100)).toFixed(2));
  const siteFreightInr = Number(Math.max(0, grossAmount - millBaseCostInr - fabricationBendInr).toFixed(2));
  return { millBaseCostInr, fabricationBendInr, siteFreightInr };
}
