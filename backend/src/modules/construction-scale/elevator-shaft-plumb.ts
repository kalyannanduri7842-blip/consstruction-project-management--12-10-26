export interface ElevatorShaftPlumbInput {
  shaftPlumbPassed: boolean;
  pitDryVerified: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks elevator rail installation until plumb and pit waterproofing pass.
 */
export function verifyElevatorShaftPlumb(input: ElevatorShaftPlumbInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.shaftPlumbPassed) blockers.push('SHAFT_OUT_OF_PLUMB');
  if (!input.pitDryVerified) blockers.push('PIT_SEEPAGE');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
