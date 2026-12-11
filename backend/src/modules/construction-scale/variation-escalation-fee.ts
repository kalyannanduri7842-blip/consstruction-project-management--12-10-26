export interface VariationEscalationFeeBill {
  indexPointsGain: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Computes contract price adjustment above 5% WPI baseline band.
 */
export function calculateVariationEscalationFee(units: number, customRate = 12500): VariationEscalationFeeBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('indexPointsGain and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 5).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 0 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    indexPointsGain: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
