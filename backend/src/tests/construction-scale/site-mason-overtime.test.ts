import { calculateSiteMasonOvertime } from '../../modules/construction-scale/site-mason-overtime';

describe('calculateSiteMasonOvertime', () => {
  it('waives allowance up to 8 and calculates billable overage', () => {
    expect(calculateSiteMasonOvertime(8).netPayable).toBe(0);
    const billed = calculateSiteMasonOvertime(18);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(1800);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateSiteMasonOvertime(-5)).toThrow('shiftHours');
  });
});
