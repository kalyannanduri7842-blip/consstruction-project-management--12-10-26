export interface CraneDailyPrestartInput {
  limitSwitchesOk: boolean;
  lmiCalibrated: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks morning crane picks unless limit switches and LMI calibrate.
 */
export function verifyCraneDailyPrestart(input: CraneDailyPrestartInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.limitSwitchesOk) blockers.push('LIMIT_SWITCH_FAULT');
  if (!input.lmiCalibrated) blockers.push('LMI_UNCALIBRATED');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
