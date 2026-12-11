import { verifyFireSprinklerPressure } from '../../modules/construction-scale/fire-sprinkler-pressure';

describe('verifyFireSprinklerPressure', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyFireSprinklerPressure({ pressure14BarHeld: false, witnessSigned: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['PRESSURE_DROP']);

    expect(verifyFireSprinklerPressure({ pressure14BarHeld: true, witnessSigned: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyFireSprinklerPressure({ pressure14BarHeld: false, witnessSigned: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
