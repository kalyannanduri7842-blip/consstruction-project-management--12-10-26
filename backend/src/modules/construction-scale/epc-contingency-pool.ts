export interface EpcContingencyPoolSplit {
  geotechRiskPoolInr: number;
  priceEscalationPoolInr: number;
  scopeChangePoolInr: number;
}

/**
 * Allocates project contingency reserve across sub-surface, price, and scope risk.
 */
export function allocateEpcContingencyPool(grossAmount: number): EpcContingencyPoolSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const geotechRiskPoolInr = Number((grossAmount * (40 / 100)).toFixed(2));
  const priceEscalationPoolInr = Number((grossAmount * (35 / 100)).toFixed(2));
  const scopeChangePoolInr = Number(Math.max(0, grossAmount - geotechRiskPoolInr - priceEscalationPoolInr).toFixed(2));
  return { geotechRiskPoolInr, priceEscalationPoolInr, scopeChangePoolInr };
}
