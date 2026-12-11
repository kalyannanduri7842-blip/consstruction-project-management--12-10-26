export interface LiquidatedDamagesBill {
  delayDays: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Calculates weekly contract LD penalty past 14-day grace period.
 */
export function calculateLiquidatedDamages(units: number, customRate = 15000): LiquidatedDamagesBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('delayDays and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 14).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 0 / 100)).toFixed(2));
  const cappedTotal = Math.min(750000, grossCharge);
  return {
    delayDays: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
