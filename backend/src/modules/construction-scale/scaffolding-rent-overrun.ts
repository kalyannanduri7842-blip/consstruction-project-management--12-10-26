export interface ScaffoldingRentOverrunBill {
  daysHeld: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Bills daily scaffolding extension charges past 30 contracted days.
 */
export function calculateScaffoldingRentOverrun(units: number, customRate = 850): ScaffoldingRentOverrunBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('daysHeld and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 30).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    daysHeld: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
