import { verifyExcavationShoringGate } from '../../modules/construction-scale/excavation-shoring-gate';

describe('verifyExcavationShoringGate', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyExcavationShoringGate({ utilityScanClear: false, shoringInstalled: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['LIVE_UTILITY_RISK']);

    expect(verifyExcavationShoringGate({ utilityScanClear: true, shoringInstalled: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyExcavationShoringGate({ utilityScanClear: false, shoringInstalled: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
