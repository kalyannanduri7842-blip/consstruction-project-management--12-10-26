import { verifySlabPourClearance } from '../../modules/construction-scale/slab-pour-clearance';

describe('verifySlabPourClearance', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifySlabPourClearance({ rebarBbsChecked: false, mepSleevesSigned: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['REBAR_UNCHECKED']);

    expect(verifySlabPourClearance({ rebarBbsChecked: true, mepSleevesSigned: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifySlabPourClearance({ rebarBbsChecked: false, mepSleevesSigned: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
