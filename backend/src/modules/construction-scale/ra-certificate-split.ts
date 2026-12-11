export interface RaCertificateSplitSplit {
  vendorNetPayInr: number;
  retentionHoldInr: number;
  statutoryTaxPoolInr: number;
}

/**
 * Splits certified gross contractor bill across vendor payout, retention, and TDS.
 */
export function allocateRaCertificateSplit(grossAmount: number): RaCertificateSplitSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const vendorNetPayInr = Number((grossAmount * (83 / 100)).toFixed(2));
  const retentionHoldInr = Number((grossAmount * (5 / 100)).toFixed(2));
  const statutoryTaxPoolInr = Number(Math.max(0, grossAmount - vendorNetPayInr - retentionHoldInr).toFixed(2));
  return { vendorNetPayInr, retentionHoldInr, statutoryTaxPoolInr };
}
