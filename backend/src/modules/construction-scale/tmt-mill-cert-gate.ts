export interface TmtMillCertGateInput {
  mtcVerified: boolean;
  bendTestPassed: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Quarantines site steel lots lacking MTC and bend lab verification.
 */
export function verifyTmtMillCertGate(input: TmtMillCertGateInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.mtcVerified) blockers.push('MTC_MISSING');
  if (!input.bendTestPassed) blockers.push('BEND_TEST_FAILED');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
