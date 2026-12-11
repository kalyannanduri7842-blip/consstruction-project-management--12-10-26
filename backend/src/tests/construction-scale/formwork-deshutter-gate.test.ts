import { verifyFormworkDeshutterGate } from '../../modules/construction-scale/formwork-deshutter-gate';

describe('verifyFormworkDeshutterGate', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyFormworkDeshutterGate({ cubeStrengthMet: false, structuralSignoff: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['INSUFFICIENT_MPA']);

    expect(verifyFormworkDeshutterGate({ cubeStrengthMet: true, structuralSignoff: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyFormworkDeshutterGate({ cubeStrengthMet: false, structuralSignoff: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
