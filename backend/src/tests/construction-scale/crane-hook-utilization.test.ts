import { computeCraneHookUtilization } from '../../modules/construction-scale/crane-hook-utilization';

describe('computeCraneHookUtilization', () => {
  it('computes ratio KPI against 75% SLA benchmark', () => {
    expect(computeCraneHookUtilization(79, 100).meetsTarget).toBe(true);
    expect(computeCraneHookUtilization(67, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeCraneHookUtilization(10, 0)).toThrow('shiftHours');
  });
});
