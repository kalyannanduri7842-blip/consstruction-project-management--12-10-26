export interface EarthPitResistanceInput {
  ohmsBelowThreshold: boolean;
  continuityVerified: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks transformer charging until earth resistance tests < 1 Ohm.
 */
export function verifyEarthPitResistance(input: EarthPitResistanceInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.ohmsBelowThreshold) blockers.push('HIGH_EARTH_OHMS');
  if (!input.continuityVerified) blockers.push('EARTH_GRID_OPEN');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
