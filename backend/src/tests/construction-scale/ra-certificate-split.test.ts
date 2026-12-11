import { allocateRaCertificateSplit } from '../../modules/construction-scale/ra-certificate-split';

describe('allocateRaCertificateSplit', () => {
  it('allocates 83%/5% and residual cleanly with penny-exact sum', () => {
    expect(allocateRaCertificateSplit(1000)).toEqual({
      vendorNetPayInr: 830.0,
      retentionHoldInr: 50.0,
      statutoryTaxPoolInr: 120.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateRaCertificateSplit(-1)).toThrow('grossAmount');
  });
});
