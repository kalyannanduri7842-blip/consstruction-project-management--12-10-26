import { computeReworkCostPct } from '../../modules/construction-scale/rework-cost-pct';

describe('computeReworkCostPct', () => {
  it('computes ratio KPI against 1.8% SLA benchmark', () => {
    expect(computeReworkCostPct(0.9, 100).meetsTarget).toBe(true);
    expect(computeReworkCostPct(7.8, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeReworkCostPct(10, 0)).toThrow('billedWorkValue');
  });
});
