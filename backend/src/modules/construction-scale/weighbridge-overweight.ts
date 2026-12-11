export interface WeighbridgeOverweightBill {
  excessTons: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Calculates quarry supplier overweight deduction per excess ton.
 */
export function calculateWeighbridgeOverweight(units: number, customRate = 1200): WeighbridgeOverweightBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('excessTons and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 0 / 100)).toFixed(2));
  const cappedTotal = Math.min(15000, grossCharge);
  return {
    excessTons: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
