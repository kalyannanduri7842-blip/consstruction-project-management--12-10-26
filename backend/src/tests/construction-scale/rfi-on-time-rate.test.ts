import { computeRfiOnTimeRate } from '../../modules/construction-scale/rfi-on-time-rate';

describe('computeRfiOnTimeRate', () => {
  it('computes ratio KPI against 90% SLA benchmark', () => {
    expect(computeRfiOnTimeRate(94, 100).meetsTarget).toBe(true);
    expect(computeRfiOnTimeRate(82, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeRfiOnTimeRate(10, 0)).toThrow('totalRfis');
  });
});
