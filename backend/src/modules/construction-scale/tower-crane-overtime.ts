export interface TowerCraneOvertimeBill {
  hours: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Calculates crane overtime hours beyond 240 monthly minimum hours.
 */
export function calculateTowerCraneOvertime(units: number, customRate = 1450): TowerCraneOvertimeBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('hours and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 240).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = Math.min(180000, grossCharge);
  return {
    hours: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
