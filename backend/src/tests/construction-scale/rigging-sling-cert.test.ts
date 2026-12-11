import { verifyRiggingSlingCert } from '../../modules/construction-scale/rigging-sling-cert';

describe('verifyRiggingSlingCert', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyRiggingSlingCert({ tpiCertValid: false, shacklePinsChecked: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['TPI_EXPIRED']);

    expect(verifyRiggingSlingCert({ tpiCertValid: true, shacklePinsChecked: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyRiggingSlingCert({ tpiCertValid: false, shacklePinsChecked: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
