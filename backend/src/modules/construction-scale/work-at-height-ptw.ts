export interface WorkAtHeightPtwInput {
  fullHarnessOk: boolean;
  lifelineAnchored: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Enforces safety harness and lifeline check before facade access.
 */
export function verifyWorkAtHeightPtw(input: WorkAtHeightPtwInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.fullHarnessOk) blockers.push('HARNESS_FAILED');
  if (!input.lifelineAnchored) blockers.push('LIFELINE_UNANCHORED');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
