export interface SalvageScrapCreditSplit {
  ownerCreditInr: number;
  siteWelfareFundInr: number;
  disposalHandlingInr: number;
}

/**
 * Allocates scrap sales between contractor rebate, site fund, and admin.
 */
export function allocateSalvageScrapCredit(grossAmount: number): SalvageScrapCreditSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const ownerCreditInr = Number((grossAmount * (60 / 100)).toFixed(2));
  const siteWelfareFundInr = Number((grossAmount * (25 / 100)).toFixed(2));
  const disposalHandlingInr = Number(Math.max(0, grossAmount - ownerCreditInr - siteWelfareFundInr).toFixed(2));
  return { ownerCreditInr, siteWelfareFundInr, disposalHandlingInr };
}
