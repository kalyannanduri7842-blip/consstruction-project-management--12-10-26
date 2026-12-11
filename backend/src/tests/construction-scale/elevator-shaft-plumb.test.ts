import { verifyElevatorShaftPlumb } from '../../modules/construction-scale/elevator-shaft-plumb';

describe('verifyElevatorShaftPlumb', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyElevatorShaftPlumb({ shaftPlumbPassed: false, pitDryVerified: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['SHAFT_OUT_OF_PLUMB']);

    expect(verifyElevatorShaftPlumb({ shaftPlumbPassed: true, pitDryVerified: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyElevatorShaftPlumb({ shaftPlumbPassed: false, pitDryVerified: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
