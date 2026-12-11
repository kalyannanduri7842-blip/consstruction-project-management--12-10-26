import { allocateSubcontractorHoldback } from '../../modules/construction-scale/subcontractor-holdback';

describe('allocateSubcontractorHoldback', () => {
  it('allocates 88%/10% and residual cleanly with penny-exact sum', () => {
    expect(allocateSubcontractorHoldback(1000)).toEqual({
      immediatePayInr: 880.0,
      snagHoldbackInr: 100.0,
      tdsWithheldInr: 20.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateSubcontractorHoldback(-1)).toThrow('grossAmount');
  });
});
