import { calculateDgSetPowerBackup } from '../../modules/construction-scale/dg-set-power-backup';

describe('calculateDgSetPowerBackup', () => {
  it('waives allowance up to 50 and calculates billable overage', () => {
    expect(calculateDgSetPowerBackup(50).netPayable).toBe(0);
    const billed = calculateDgSetPowerBackup(60);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(23010.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateDgSetPowerBackup(-5)).toThrow('runHours');
  });
});
