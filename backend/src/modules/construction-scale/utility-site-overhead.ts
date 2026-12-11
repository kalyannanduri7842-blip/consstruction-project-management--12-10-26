export interface UtilitySiteOverheadSplit {
  tempPowerInr: number;
  waterAndCuringInr: number;
  laborCampOpsInr: number;
}

/**
 * Allocates monthly site prelim budgets across temp power, water, and labor camp.
 */
export function allocateUtilitySiteOverhead(grossAmount: number): UtilitySiteOverheadSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const tempPowerInr = Number((grossAmount * (42 / 100)).toFixed(2));
  const waterAndCuringInr = Number((grossAmount * (23 / 100)).toFixed(2));
  const laborCampOpsInr = Number(Math.max(0, grossAmount - tempPowerInr - waterAndCuringInr).toFixed(2));
  return { tempPowerInr, waterAndCuringInr, laborCampOpsInr };
}
