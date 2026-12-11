export interface WaterTankerSupplyBill {
  tankers: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Bills external curing water tankers past 10 free site loads.
 */
export function calculateWaterTankerSupply(units: number, customRate = 1100): WaterTankerSupplyBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('tankers and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 10).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 5 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    tankers: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
