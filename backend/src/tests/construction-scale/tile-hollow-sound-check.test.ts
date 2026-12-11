import { verifyTileHollowSoundCheck } from '../../modules/construction-scale/tile-hollow-sound-check';

describe('verifyTileHollowSoundCheck', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyTileHollowSoundCheck({ zeroHollowTiles: false, laserLevelPassed: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['HOLLOW_ADHESIVE_GAP']);

    expect(verifyTileHollowSoundCheck({ zeroHollowTiles: true, laserLevelPassed: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyTileHollowSoundCheck({ zeroHollowTiles: false, laserLevelPassed: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
