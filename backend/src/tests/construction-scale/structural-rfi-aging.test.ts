import { evaluateStructuralRfiAging } from '../../modules/construction-scale/structural-rfi-aging';

describe('evaluateStructuralRfiAging', () => {
  it('classifies NORMAL, WARNING (>= 4), and CRITICAL (>= 7) days', () => {
    expect(evaluateStructuralRfiAging(2.4).severity).toBe('NORMAL');
    expect(evaluateStructuralRfiAging(5.5).severity).toBe('WARNING');
    const crit = evaluateStructuralRfiAging(8.4);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateStructuralRfiAging(-1)).toThrow('ageDays');
  });
});
