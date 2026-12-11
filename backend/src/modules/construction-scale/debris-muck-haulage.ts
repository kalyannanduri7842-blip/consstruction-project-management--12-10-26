export interface DebrisMuckHaulageBill {
  tipperLoads: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Calculates C&D debris disposal charges beyond 20 free trips.
 */
export function calculateDebrisMuckHaulage(units: number, customRate = 2200): DebrisMuckHaulageBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('tipperLoads and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 20).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    tipperLoads: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
