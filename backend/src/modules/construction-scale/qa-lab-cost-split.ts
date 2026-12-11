export interface QaLabCostSplitSplit {
  concreteLabInr: number;
  rebarTestingInr: number;
  geotechNablInr: number;
}

/**
 * Allocates QA testing allocations across concrete, steel, and geotech tests.
 */
export function allocateQaLabCostSplit(grossAmount: number): QaLabCostSplitSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const concreteLabInr = Number((grossAmount * (50 / 100)).toFixed(2));
  const rebarTestingInr = Number((grossAmount * (25 / 100)).toFixed(2));
  const geotechNablInr = Number(Math.max(0, grossAmount - concreteLabInr - rebarTestingInr).toFixed(2));
  return { concreteLabInr, rebarTestingInr, geotechNablInr };
}
