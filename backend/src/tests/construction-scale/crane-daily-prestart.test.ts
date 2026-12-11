import { verifyCraneDailyPrestart } from '../../modules/construction-scale/crane-daily-prestart';

describe('verifyCraneDailyPrestart', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyCraneDailyPrestart({ limitSwitchesOk: false, lmiCalibrated: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['LIMIT_SWITCH_FAULT']);

    expect(verifyCraneDailyPrestart({ limitSwitchesOk: true, lmiCalibrated: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyCraneDailyPrestart({ limitSwitchesOk: false, lmiCalibrated: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
