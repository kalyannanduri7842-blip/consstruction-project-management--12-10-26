import { verifySubcontractorEsicLock } from '../../modules/construction-scale/subcontractor-esic-lock';

describe('verifySubcontractorEsicLock', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifySubcontractorEsicLock({ wcPolicyActive: false, esicChallanPaid: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['WC_POLICY_LAPSED']);

    expect(verifySubcontractorEsicLock({ wcPolicyActive: true, esicChallanPaid: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifySubcontractorEsicLock({ wcPolicyActive: false, esicChallanPaid: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
