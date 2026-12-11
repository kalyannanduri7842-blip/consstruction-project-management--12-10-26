export interface SubcontractorHoldbackSplit {
  immediatePayInr: number;
  snagHoldbackInr: number;
  tdsWithheldInr: number;
}

/**
 * Splits trade subcontractor invoices into immediate bank pay, snag hold, and TDS.
 */
export function allocateSubcontractorHoldback(grossAmount: number): SubcontractorHoldbackSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const immediatePayInr = Number((grossAmount * (88 / 100)).toFixed(2));
  const snagHoldbackInr = Number((grossAmount * (10 / 100)).toFixed(2));
  const tdsWithheldInr = Number(Math.max(0, grossAmount - immediatePayInr - snagHoldbackInr).toFixed(2));
  return { immediatePayInr, snagHoldbackInr, tdsWithheldInr };
}
