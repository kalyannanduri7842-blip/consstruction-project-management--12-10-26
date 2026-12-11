import { computeCashflowCollectionEff } from '../../modules/construction-scale/cashflow-collection-eff';

describe('computeCashflowCollectionEff', () => {
  it('computes ratio KPI against 92% SLA benchmark', () => {
    expect(computeCashflowCollectionEff(96, 100).meetsTarget).toBe(true);
    expect(computeCashflowCollectionEff(84, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeCashflowCollectionEff(10, 0)).toThrow('certifiedInr');
  });
});
