import { verifyWorkAtHeightPtw } from '../../modules/construction-scale/work-at-height-ptw';

describe('verifyWorkAtHeightPtw', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyWorkAtHeightPtw({ fullHarnessOk: false, lifelineAnchored: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['HARNESS_FAILED']);

    expect(verifyWorkAtHeightPtw({ fullHarnessOk: true, lifelineAnchored: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyWorkAtHeightPtw({ fullHarnessOk: false, lifelineAnchored: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
