export interface ConfinedAirBlowerInput {
  blowerRunning: boolean;
  tripodWinchRigged: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Requires active air blower and tripod winch before confined entry.
 */
export function verifyConfinedAirBlower(input: ConfinedAirBlowerInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.blowerRunning) blockers.push('NO_VENTILATION');
  if (!input.tripodWinchRigged) blockers.push('RESCUE_TRIPOD_MISSING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
