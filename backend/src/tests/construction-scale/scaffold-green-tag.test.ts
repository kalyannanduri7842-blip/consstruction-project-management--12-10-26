import { verifyScaffoldGreenTag } from '../../modules/construction-scale/scaffold-green-tag';

describe('verifyScaffoldGreenTag', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyScaffoldGreenTag({ greenTagCurrent: false, toeBoardsSecured: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['SCAFFOLD_RED_TAGGED']);

    expect(verifyScaffoldGreenTag({ greenTagCurrent: true, toeBoardsSecured: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyScaffoldGreenTag({ greenTagCurrent: false, toeBoardsSecured: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
