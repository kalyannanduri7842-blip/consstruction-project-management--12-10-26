export interface ReworkBackchargeBill {
  openSnags: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Applies third-party snag closure backcharge per unclosed item.
 */
export function calculateReworkBackcharge(units: number, customRate = 3500): ReworkBackchargeBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('openSnags and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    openSnags: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
