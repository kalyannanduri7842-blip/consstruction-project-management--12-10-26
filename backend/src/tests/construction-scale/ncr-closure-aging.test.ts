import { computeNcrClosureAging } from '../../modules/construction-scale/ncr-closure-aging';

describe('computeNcrClosureAging', () => {
  it('computes ratio KPI against 90% SLA benchmark', () => {
    expect(computeNcrClosureAging(94, 100).meetsTarget).toBe(true);
    expect(computeNcrClosureAging(82, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeNcrClosureAging(10, 0)).toThrow('totalNcrs');
  });
});
