import { allocateReraEscrowAllocation } from '../../modules/construction-scale/rera-escrow-allocation';

describe('allocateReraEscrowAllocation', () => {
  it('allocates 70%/20% and residual cleanly with penny-exact sum', () => {
    expect(allocateReraEscrowAllocation(1000)).toEqual({
      escrowProjectPoolInr: 700.0,
      corporateOverheadsInr: 200.0,
      debtServicePoolInr: 100.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateReraEscrowAllocation(-1)).toThrow('grossAmount');
  });
});
