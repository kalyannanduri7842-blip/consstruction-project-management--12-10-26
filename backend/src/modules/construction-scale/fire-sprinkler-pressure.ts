export interface FireSprinklerPressureInput {
  pressure14BarHeld: boolean;
  witnessSigned: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Validates NFPA-13 14-bar hydro test and gauge hold before ceiling.
 */
export function verifyFireSprinklerPressure(input: FireSprinklerPressureInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.pressure14BarHeld) blockers.push('PRESSURE_DROP');
  if (!input.witnessSigned) blockers.push('FIRE_ENGINEER_UNSIGNED');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
