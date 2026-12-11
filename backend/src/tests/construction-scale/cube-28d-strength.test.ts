import { evaluateCube28dStrength } from '../../modules/construction-scale/cube-28d-strength';

describe('evaluateCube28dStrength', () => {
  it('classifies NORMAL, WARNING (<= 33), and CRITICAL (<= 28) MPa', () => {
    expect(evaluateCube28dStrength(46.2).severity).toBe('NORMAL');
    expect(evaluateCube28dStrength(30.5).severity).toBe('WARNING');
    const crit = evaluateCube28dStrength(19.6);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateCube28dStrength(-1)).toThrow('strengthMpa');
  });
});
