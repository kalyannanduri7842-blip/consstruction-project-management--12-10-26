import { evaluateSlumpConeDrift } from '../../modules/construction-scale/slump-cone-drift';

describe('evaluateSlumpConeDrift', () => {
  it('classifies NORMAL, WARNING (>= 20), and CRITICAL (>= 35) mm', () => {
    expect(evaluateSlumpConeDrift(12.0).severity).toBe('NORMAL');
    expect(evaluateSlumpConeDrift(27.5).severity).toBe('WARNING');
    const crit = evaluateSlumpConeDrift(42.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateSlumpConeDrift(-1)).toThrow('slumpDeltaMm');
  });
});
