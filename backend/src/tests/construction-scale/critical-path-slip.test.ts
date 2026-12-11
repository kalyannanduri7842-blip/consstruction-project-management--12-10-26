import { evaluateCriticalPathSlip } from '../../modules/construction-scale/critical-path-slip';

describe('evaluateCriticalPathSlip', () => {
  it('classifies NORMAL, WARNING (>= 5), and CRITICAL (>= 12) days', () => {
    expect(evaluateCriticalPathSlip(3.0).severity).toBe('NORMAL');
    expect(evaluateCriticalPathSlip(8.5).severity).toBe('WARNING');
    const crit = evaluateCriticalPathSlip(14.4);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateCriticalPathSlip(-1)).toThrow('slipDays');
  });
});
