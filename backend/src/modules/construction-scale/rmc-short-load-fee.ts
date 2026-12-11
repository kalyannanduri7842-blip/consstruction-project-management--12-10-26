export interface RmcShortLoadFeeBill {
  cubicMetersMissing: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Bills RMC short-load fee for orders under 6 cubic meters.
 */
export function calculateRmcShortLoadFee(units: number, customRate = 650): RmcShortLoadFeeBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('cubicMetersMissing and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 0).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = Math.min(3900, grossCharge);
  return {
    cubicMetersMissing: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
