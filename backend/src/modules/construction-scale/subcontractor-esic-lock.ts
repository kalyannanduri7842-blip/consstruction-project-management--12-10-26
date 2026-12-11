export interface SubcontractorEsicLockInput {
  wcPolicyActive: boolean;
  esicChallanPaid: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Holds contractor RA payout without active worker insurance and ESIC.
 */
export function verifySubcontractorEsicLock(input: SubcontractorEsicLockInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.wcPolicyActive) blockers.push('WC_POLICY_LAPSED');
  if (!input.esicChallanPaid) blockers.push('ESIC_CHALLAN_MISSING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
