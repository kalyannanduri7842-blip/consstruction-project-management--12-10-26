export interface HseBudgetSplitterSplit {
  ppeInventoryInr: number;
  inductionTrainingInr: number;
  barricadeSafetyInr: number;
}

/**
 * Splits statutory safety budget across worker PPE, training, and edge barriers.
 */
export function allocateHseBudgetSplitter(grossAmount: number): HseBudgetSplitterSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const ppeInventoryInr = Number((grossAmount * (45 / 100)).toFixed(2));
  const inductionTrainingInr = Number((grossAmount * (20 / 100)).toFixed(2));
  const barricadeSafetyInr = Number(Math.max(0, grossAmount - ppeInventoryInr - inductionTrainingInr).toFixed(2));
  return { ppeInventoryInr, inductionTrainingInr, barricadeSafetyInr };
}
