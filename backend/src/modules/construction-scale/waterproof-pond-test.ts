export interface WaterproofPondTestInput {
  pondTest72hPassed: boolean;
  undersideDryVerified: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks screed & tiling over wet areas until 72h pond test passes.
 */
export function verifyWaterproofPondTest(input: WaterproofPondTestInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.pondTest72hPassed) blockers.push('POND_TEST_PENDING');
  if (!input.undersideDryVerified) blockers.push('SEEPAGE_DETECTED');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
