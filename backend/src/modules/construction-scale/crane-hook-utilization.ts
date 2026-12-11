export interface CraneHookUtilizationKpi {
  activeLiftingHours: number;
  shiftHours: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks productive crane lifting hours against available shift hours.
 */
export function computeCraneHookUtilization(activeLiftingHours: number, shiftHours: number): CraneHookUtilizationKpi {
  if (activeLiftingHours < 0 || shiftHours <= 0) {
    throw new Error('activeLiftingHours must be non-negative and shiftHours strictly positive');
  }
  const ratePct = Number(((activeLiftingHours / shiftHours) * 100).toFixed(2));
  return {
    activeLiftingHours,
    shiftHours,
    ratePct,
    meetsTarget: ratePct >= 75,
  };
}
