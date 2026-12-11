import { computeSubmittalFirstPass } from '../../modules/construction-scale/submittal-first-pass';

describe('computeSubmittalFirstPass', () => {
  it('computes ratio KPI against 82% SLA benchmark', () => {
    expect(computeSubmittalFirstPass(86, 100).meetsTarget).toBe(true);
    expect(computeSubmittalFirstPass(74, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeSubmittalFirstPass(10, 0)).toThrow('totalSubmittals');
  });
});
