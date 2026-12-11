import { calculateTowerCraneOvertime } from '../../modules/construction-scale/tower-crane-overtime';

describe('calculateTowerCraneOvertime', () => {
  it('waives allowance up to 240 and calculates billable overage', () => {
    expect(calculateTowerCraneOvertime(240).netPayable).toBe(0);
    const billed = calculateTowerCraneOvertime(250);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(17110.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateTowerCraneOvertime(-5)).toThrow('hours');
  });
});
