import { allocateUtilitySiteOverhead } from '../../modules/construction-scale/utility-site-overhead';

describe('allocateUtilitySiteOverhead', () => {
  it('allocates 42%/23% and residual cleanly with penny-exact sum', () => {
    expect(allocateUtilitySiteOverhead(1000)).toEqual({
      tempPowerInr: 420.0,
      waterAndCuringInr: 230.0,
      laborCampOpsInr: 350.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateUtilitySiteOverhead(-1)).toThrow('grossAmount');
  });
});
