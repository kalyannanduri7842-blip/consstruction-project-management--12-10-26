export interface ImportFacadeLandedSplit {
  fobPanelCostInr: number;
  customsDutyInr: number;
  inlandDrayageInr: number;
}

/**
 * Splits imported facade curtain-wall procurement across FOB, customs, and freight.
 */
export function allocateImportFacadeLanded(grossAmount: number): ImportFacadeLandedSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const fobPanelCostInr = Number((grossAmount * (68 / 100)).toFixed(2));
  const customsDutyInr = Number((grossAmount * (22 / 100)).toFixed(2));
  const inlandDrayageInr = Number(Math.max(0, grossAmount - fobPanelCostInr - customsDutyInr).toFixed(2));
  return { fobPanelCostInr, customsDutyInr, inlandDrayageInr };
}
