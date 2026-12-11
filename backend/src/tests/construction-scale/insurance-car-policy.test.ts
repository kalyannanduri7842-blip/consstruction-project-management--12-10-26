import { allocateInsuranceCarPolicy } from '../../modules/construction-scale/insurance-car-policy';

describe('allocateInsuranceCarPolicy', () => {
  it('allocates 72%/10% and residual cleanly with penny-exact sum', () => {
    expect(allocateInsuranceCarPolicy(1000)).toEqual({
      civilWorksCoverInr: 720.0,
      thirdPartyLiabilityInr: 100.0,
      policyGstInr: 180.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateInsuranceCarPolicy(-1)).toThrow('grossAmount');
  });
});
