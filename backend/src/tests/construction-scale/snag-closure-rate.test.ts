import { computeSnagClosureRate } from '../../modules/construction-scale/snag-closure-rate';

describe('computeSnagClosureRate', () => {
  it('computes ratio KPI against 95% SLA benchmark', () => {
    expect(computeSnagClosureRate(99, 100).meetsTarget).toBe(true);
    expect(computeSnagClosureRate(87, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeSnagClosureRate(10, 0)).toThrow('totalSnags');
  });
});
