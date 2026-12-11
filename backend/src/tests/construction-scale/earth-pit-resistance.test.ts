import { verifyEarthPitResistance } from '../../modules/construction-scale/earth-pit-resistance';

describe('verifyEarthPitResistance', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyEarthPitResistance({ ohmsBelowThreshold: false, continuityVerified: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['HIGH_EARTH_OHMS']);

    expect(verifyEarthPitResistance({ ohmsBelowThreshold: true, continuityVerified: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyEarthPitResistance({ ohmsBelowThreshold: false, continuityVerified: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
