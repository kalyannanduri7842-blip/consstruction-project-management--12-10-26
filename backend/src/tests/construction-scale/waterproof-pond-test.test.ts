import { verifyWaterproofPondTest } from '../../modules/construction-scale/waterproof-pond-test';

describe('verifyWaterproofPondTest', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyWaterproofPondTest({ pondTest72hPassed: false, undersideDryVerified: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['POND_TEST_PENDING']);

    expect(verifyWaterproofPondTest({ pondTest72hPassed: true, undersideDryVerified: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyWaterproofPondTest({ pondTest72hPassed: false, undersideDryVerified: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
