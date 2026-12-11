export interface DgSetPowerBackupBill {
  runHours: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Computes DG backup runtime charges past 50 covered test hours.
 */
export function calculateDgSetPowerBackup(units: number, customRate = 1950): DgSetPowerBackupBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('runHours and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 50).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    runHours: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
