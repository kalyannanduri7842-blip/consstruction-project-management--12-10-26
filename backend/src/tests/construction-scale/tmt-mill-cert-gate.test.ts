import { verifyTmtMillCertGate } from '../../modules/construction-scale/tmt-mill-cert-gate';

describe('verifyTmtMillCertGate', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyTmtMillCertGate({ mtcVerified: false, bendTestPassed: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['MTC_MISSING']);

    expect(verifyTmtMillCertGate({ mtcVerified: true, bendTestPassed: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyTmtMillCertGate({ mtcVerified: false, bendTestPassed: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
