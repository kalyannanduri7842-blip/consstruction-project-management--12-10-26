import { allocateEpcContingencyPool } from '../../modules/construction-scale/epc-contingency-pool';

describe('allocateEpcContingencyPool', () => {
  it('allocates 40%/35% and residual cleanly with penny-exact sum', () => {
    expect(allocateEpcContingencyPool(1000)).toEqual({
      geotechRiskPoolInr: 400.0,
      priceEscalationPoolInr: 350.0,
      scopeChangePoolInr: 250.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateEpcContingencyPool(-1)).toThrow('grossAmount');
  });
});
