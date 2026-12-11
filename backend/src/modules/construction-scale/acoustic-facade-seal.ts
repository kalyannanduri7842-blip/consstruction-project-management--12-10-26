export interface AcousticFacadeSealInput {
  hoseTestPassed: boolean;
  sealantCured: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Enforces facade field water-spray test prior to interior drywall.
 */
export function verifyAcousticFacadeSeal(input: AcousticFacadeSealInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.hoseTestPassed) blockers.push('GLAZING_LEAK');
  if (!input.sealantCured) blockers.push('SILICONE_UNCURED');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
