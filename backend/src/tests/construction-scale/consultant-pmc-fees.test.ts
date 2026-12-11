import { allocateConsultantPmcFees } from '../../modules/construction-scale/consultant-pmc-fees';

describe('allocateConsultantPmcFees', () => {
  it('allocates 40%/35% and residual cleanly with penny-exact sum', () => {
    expect(allocateConsultantPmcFees(1000)).toEqual({
      structuralDesignInr: 400.0,
      mepConsultancyInr: 350.0,
      qsAuditFeeInr: 250.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateConsultantPmcFees(-1)).toThrow('grossAmount');
  });
});
