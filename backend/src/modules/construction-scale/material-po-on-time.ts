export interface MaterialPoOnTimeKpi {
  onTimeDeliveries: number;
  totalPos: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures supplier deliveries arriving on scheduled pour dates.
 */
export function computeMaterialPoOnTime(onTimeDeliveries: number, totalPos: number): MaterialPoOnTimeKpi {
  if (onTimeDeliveries < 0 || totalPos <= 0) {
    throw new Error('onTimeDeliveries must be non-negative and totalPos strictly positive');
  }
  const ratePct = Number(((onTimeDeliveries / totalPos) * 100).toFixed(2));
  return {
    onTimeDeliveries,
    totalPos,
    ratePct,
    meetsTarget: ratePct >= 92,
  };
}
