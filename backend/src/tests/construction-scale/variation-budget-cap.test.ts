import { computeVariationBudgetCap } from '../../modules/construction-scale/variation-budget-cap';

describe('computeVariationBudgetCap', () => {
  it('computes ratio KPI against 80% SLA benchmark', () => {
    expect(computeVariationBudgetCap(40.0, 100).meetsTarget).toBe(true);
    expect(computeVariationBudgetCap(86, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeVariationBudgetCap(10, 0)).toThrow('contractContingency');
  });
});
