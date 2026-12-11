export interface ReraEscrowAllocationSplit {
  escrowProjectPoolInr: number;
  corporateOverheadsInr: number;
  debtServicePoolInr: number;
}

/**
 * Splits residential buyer unit collections under 70/30 statutory RERA split.
 */
export function allocateReraEscrowAllocation(grossAmount: number): ReraEscrowAllocationSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const escrowProjectPoolInr = Number((grossAmount * (70 / 100)).toFixed(2));
  const corporateOverheadsInr = Number((grossAmount * (20 / 100)).toFixed(2));
  const debtServicePoolInr = Number(Math.max(0, grossAmount - escrowProjectPoolInr - corporateOverheadsInr).toFixed(2));
  return { escrowProjectPoolInr, corporateOverheadsInr, debtServicePoolInr };
}
