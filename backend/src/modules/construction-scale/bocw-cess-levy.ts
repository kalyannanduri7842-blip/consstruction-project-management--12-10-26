export interface BocwCessLevyBill {
  workValueInr: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Computes mandatory 1% labor cess above INR 1M threshold projects.
 */
export function calculateBocwCessLevy(units: number, customRate = 0.01): BocwCessLevyBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('workValueInr and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 0 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    workValueInr: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
