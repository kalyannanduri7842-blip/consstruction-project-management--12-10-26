import { verifyHotWorkFireWatch } from '../../modules/construction-scale/hot-work-fire-watch';

describe('verifyHotWorkFireWatch', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyHotWorkFireWatch({ extinguisherStaged: false, fireBlanketPlaced: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['EXTINGUISHER_MISSING']);

    expect(verifyHotWorkFireWatch({ extinguisherStaged: true, fireBlanketPlaced: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyHotWorkFireWatch({ extinguisherStaged: false, fireBlanketPlaced: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
