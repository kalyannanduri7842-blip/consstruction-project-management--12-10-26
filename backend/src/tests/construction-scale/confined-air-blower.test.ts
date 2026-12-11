import { verifyConfinedAirBlower } from '../../modules/construction-scale/confined-air-blower';

describe('verifyConfinedAirBlower', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyConfinedAirBlower({ blowerRunning: false, tripodWinchRigged: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['NO_VENTILATION']);

    expect(verifyConfinedAirBlower({ blowerRunning: true, tripodWinchRigged: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyConfinedAirBlower({ blowerRunning: false, tripodWinchRigged: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
