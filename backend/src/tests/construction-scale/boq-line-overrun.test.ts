import { evaluateBoqLineOverrun } from '../../modules/construction-scale/boq-line-overrun';

describe('evaluateBoqLineOverrun', () => {
  it('classifies NORMAL, WARNING (>= 8), and CRITICAL (>= 15) %', () => {
    expect(evaluateBoqLineOverrun(4.8).severity).toBe('NORMAL');
    expect(evaluateBoqLineOverrun(11.5).severity).toBe('WARNING');
    const crit = evaluateBoqLineOverrun(18.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateBoqLineOverrun(-1)).toThrow('overrunPct');
  });
});
