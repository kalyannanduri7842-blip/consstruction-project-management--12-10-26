export interface EquipmentUptimeKpiKpi {
  uptimeHours: number;
  scheduledHours: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks critical site plant uptime excluding preventive windows.
 */
export function computeEquipmentUptimeKpi(uptimeHours: number, scheduledHours: number): EquipmentUptimeKpiKpi {
  if (uptimeHours < 0 || scheduledHours <= 0) {
    throw new Error('uptimeHours must be non-negative and scheduledHours strictly positive');
  }
  const ratePct = Number(((uptimeHours / scheduledHours) * 100).toFixed(2));
  return {
    uptimeHours,
    scheduledHours,
    ratePct,
    meetsTarget: ratePct >= 96,
  };
}
