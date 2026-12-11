import { evaluateCostVariancePct } from '../../modules/construction-scale/cost-variance-pct';

describe('evaluateCostVariancePct', () => {
  it('classifies NORMAL, WARNING (>= 8), and CRITICAL (>= 15) %', () => {
    expect(evaluateCostVariancePct(4.8).severity).toBe('NORMAL');
    expect(evaluateCostVariancePct(11.5).severity).toBe('WARNING');
    const crit = evaluateCostVariancePct(18.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateCostVariancePct(-1)).toThrow('overrunPct');
  });
});
