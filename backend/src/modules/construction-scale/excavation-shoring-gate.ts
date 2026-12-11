export interface ExcavationShoringGateInput {
  utilityScanClear: boolean;
  shoringInstalled: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks deep excavation without underground cable scan and shoring.
 */
export function verifyExcavationShoringGate(input: ExcavationShoringGateInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.utilityScanClear) blockers.push('LIVE_UTILITY_RISK');
  if (!input.shoringInstalled) blockers.push('SHORING_MISSING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
