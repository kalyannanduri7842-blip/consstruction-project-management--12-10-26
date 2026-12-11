import { verifyAsBuiltOmDossier } from '../../modules/construction-scale/as-built-om-dossier';

describe('verifyAsBuiltOmDossier', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyAsBuiltOmDossier({ asBuiltsSubmitted: false, omManualsDelivered: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['AS_BUILTS_PENDING']);

    expect(verifyAsBuiltOmDossier({ asBuiltsSubmitted: true, omManualsDelivered: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyAsBuiltOmDossier({ asBuiltsSubmitted: false, omManualsDelivered: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
