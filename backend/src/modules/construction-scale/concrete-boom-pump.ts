export interface ConcreteBoomPumpBill {
  hours: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Bills idle pump standby hours past 2 free setup hours.
 */
export function calculateConcreteBoomPump(units: number, customRate = 3200): ConcreteBoomPumpBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('hours and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 2).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = Math.min(35000, grossCharge);
  return {
    hours: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
