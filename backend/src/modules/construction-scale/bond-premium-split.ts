export interface BondPremiumSplitSplit {
  collateralFeeInr: number;
  bankProcessingInr: number;
  stampDutyTaxInr: number;
}

/**
 * Allocates PBG issuance charges across margin fee, bank commission, and stamp.
 */
export function allocateBondPremiumSplit(grossAmount: number): BondPremiumSplitSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const collateralFeeInr = Number((grossAmount * (75 / 100)).toFixed(2));
  const bankProcessingInr = Number((grossAmount * (18 / 100)).toFixed(2));
  const stampDutyTaxInr = Number(Math.max(0, grossAmount - collateralFeeInr - bankProcessingInr).toFixed(2));
  return { collateralFeeInr, bankProcessingInr, stampDutyTaxInr };
}
