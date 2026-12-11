export interface RaBillRetentionBill {
  grossBillInr: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Computes retention holdback past INR 0 exemption floor.
 */
export function calculateRaBillRetention(units: number, customRate = 0.05): RaBillRetentionBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('grossBillInr and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 0 / 100)).toFixed(2));
  const cappedTotal = Math.min(500000, grossCharge);
  return {
    grossBillInr: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
