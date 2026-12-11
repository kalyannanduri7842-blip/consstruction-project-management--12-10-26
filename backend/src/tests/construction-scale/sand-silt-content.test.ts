import { evaluateSandSiltContent } from '../../modules/construction-scale/sand-silt-content';

describe('evaluateSandSiltContent', () => {
  it('classifies NORMAL, WARNING (>= 5), and CRITICAL (>= 8) %', () => {
    expect(evaluateSandSiltContent(3.0).severity).toBe('NORMAL');
    expect(evaluateSandSiltContent(6.5).severity).toBe('WARNING');
    const crit = evaluateSandSiltContent(9.6);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateSandSiltContent(-1)).toThrow('siltPct');
  });
});
