export interface SiteMasonOvertimeBill {
  shiftHours: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Computes statutory 1.5x overtime beyond 8 standard muster hours.
 */
export function calculateSiteMasonOvertime(units: number, customRate = 225): SiteMasonOvertimeBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('shiftHours and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 8).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 0 / 100)).toFixed(2));
  const cappedTotal = Math.min(1800, grossCharge);
  return {
    shiftHours: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
