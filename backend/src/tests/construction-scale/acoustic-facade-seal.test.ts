import { verifyAcousticFacadeSeal } from '../../modules/construction-scale/acoustic-facade-seal';

describe('verifyAcousticFacadeSeal', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyAcousticFacadeSeal({ hoseTestPassed: false, sealantCured: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['GLAZING_LEAK']);

    expect(verifyAcousticFacadeSeal({ hoseTestPassed: true, sealantCured: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyAcousticFacadeSeal({ hoseTestPassed: false, sealantCured: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
