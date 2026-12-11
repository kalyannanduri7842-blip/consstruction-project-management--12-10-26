export interface SlabPourClearanceInput {
  rebarBbsChecked: boolean;
  mepSleevesSigned: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks structural slab concrete pouring until rebar and MEP clear.
 */
export function verifySlabPourClearance(input: SlabPourClearanceInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.rebarBbsChecked) blockers.push('REBAR_UNCHECKED');
  if (!input.mepSleevesSigned) blockers.push('MEP_SLEEVES_PENDING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
