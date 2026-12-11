export interface DlpRetentionTranchesSplit {
  practicalCompletionReleaseInr: number;
  finalDlpReleaseInr: number;
  snagDeductionReserveInr: number;
}

/**
 * Splits 5% contractor security retention across PC completion and final DLP.
 */
export function allocateDlpRetentionTranches(grossAmount: number): DlpRetentionTranchesSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const practicalCompletionReleaseInr = Number((grossAmount * (50 / 100)).toFixed(2));
  const finalDlpReleaseInr = Number((grossAmount * (40 / 100)).toFixed(2));
  const snagDeductionReserveInr = Number(Math.max(0, grossAmount - practicalCompletionReleaseInr - finalDlpReleaseInr).toFixed(2));
  return { practicalCompletionReleaseInr, finalDlpReleaseInr, snagDeductionReserveInr };
}
