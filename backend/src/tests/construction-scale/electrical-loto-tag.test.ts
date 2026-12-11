import { verifyElectricalLotoTag } from '../../modules/construction-scale/electrical-loto-tag';

describe('verifyElectricalLotoTag', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyElectricalLotoTag({ lotoLocksRemoved: false, meggerTestPassed: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['LOTO_LOCK_ACTIVE']);

    expect(verifyElectricalLotoTag({ lotoLocksRemoved: true, meggerTestPassed: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyElectricalLotoTag({ lotoLocksRemoved: false, meggerTestPassed: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
