import { verifyReraMilestoneCert } from '../../modules/construction-scale/rera-milestone-cert';

describe('verifyReraMilestoneCert', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyReraMilestoneCert({ architectCertSigned: false, caAuditVerified: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['ARCHITECT_CERT_MISSING']);

    expect(verifyReraMilestoneCert({ architectCertSigned: true, caAuditVerified: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyReraMilestoneCert({ architectCertSigned: false, caAuditVerified: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
