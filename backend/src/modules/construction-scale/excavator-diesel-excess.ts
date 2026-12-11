export interface ExcavatorDieselExcessBill {
  litersUsed: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Charges vendor fuel burn beyond 12L/hr baseline consumption.
 */
export function calculateExcavatorDieselExcess(units: number, customRate = 96): ExcavatorDieselExcessBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('litersUsed and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 120).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 5 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    litersUsed: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
