export interface ClashRescanFeeBill {
  revisions: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Charges extra coordinator review fee past 2 free revisions.
 */
export function calculateClashRescanFee(units: number, customRate = 4000): ClashRescanFeeBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('revisions and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 2).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    revisions: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
