import { calculateRmcShortLoadFee } from '../../modules/construction-scale/rmc-short-load-fee';

describe('calculateRmcShortLoadFee', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculateRmcShortLoadFee(0).netPayable).toBe(0);
    const billed = calculateRmcShortLoadFee(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(3900);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateRmcShortLoadFee(-5)).toThrow('cubicMetersMissing');
  });
});
