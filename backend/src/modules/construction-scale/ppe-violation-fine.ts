export interface PpeViolationFineBill {
  violations: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Issues progressive HSE penalty per violation beyond 1 warning.
 */
export function calculatePpeViolationFine(units: number, customRate = 2500): PpeViolationFineBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('violations and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 1).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 0 / 100)).toFixed(2));
  const cappedTotal = Math.min(25000, grossCharge);
  return {
    violations: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
