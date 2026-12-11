export interface BatchingPlantHireBill {
  cubicMeters: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Bills m3 batching output past 500 m3 minimum monthly lease volume.
 */
export function calculateBatchingPlantHire(units: number, customRate = 180): BatchingPlantHireBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('cubicMeters and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 500).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = grossCharge;
  return {
    cubicMeters: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
