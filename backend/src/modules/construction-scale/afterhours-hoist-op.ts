export interface AfterhoursHoistOpBill {
  hours: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Bills dedicated passenger/material hoist standby hours on holidays.
 */
export function calculateAfterhoursHoistOp(units: number, customRate = 900): AfterhoursHoistOpBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('hours and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = Math.min(9000, grossCharge);
  return {
    hours: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
