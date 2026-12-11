export interface CoreCutRetestFeeBill {
  coresExtracted: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Recovers third-party NABL core-cut lab cost from contractor RA bill.
 */
export function calculateCoreCutRetestFee(units: number, customRate = 4500): CoreCutRetestFeeBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('coresExtracted and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    coresExtracted: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
