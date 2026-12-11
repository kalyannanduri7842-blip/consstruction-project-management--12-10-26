import { allocateBondPremiumSplit } from '../../modules/construction-scale/bond-premium-split';

describe('allocateBondPremiumSplit', () => {
  it('allocates 75%/18% and residual cleanly with penny-exact sum', () => {
    expect(allocateBondPremiumSplit(1000)).toEqual({
      collateralFeeInr: 750.0,
      bankProcessingInr: 180.0,
      stampDutyTaxInr: 70.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateBondPremiumSplit(-1)).toThrow('grossAmount');
  });
});
