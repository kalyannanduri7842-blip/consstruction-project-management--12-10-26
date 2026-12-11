import { computeMilestoneHitRate } from '../../modules/construction-scale/milestone-hit-rate';

describe('computeMilestoneHitRate', () => {
  it('computes ratio KPI against 85% SLA benchmark', () => {
    expect(computeMilestoneHitRate(89, 100).meetsTarget).toBe(true);
    expect(computeMilestoneHitRate(77, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeMilestoneHitRate(10, 0)).toThrow('totalMilestones');
  });
});
