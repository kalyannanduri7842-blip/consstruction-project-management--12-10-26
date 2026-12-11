import { computePpcWeeklyPlan } from '../../modules/construction-scale/ppc-weekly-plan';

describe('computePpcWeeklyPlan', () => {
  it('computes ratio KPI against 85% SLA benchmark', () => {
    expect(computePpcWeeklyPlan(89, 100).meetsTarget).toBe(true);
    expect(computePpcWeeklyPlan(77, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computePpcWeeklyPlan(10, 0)).toThrow('committedTasks');
  });
});
