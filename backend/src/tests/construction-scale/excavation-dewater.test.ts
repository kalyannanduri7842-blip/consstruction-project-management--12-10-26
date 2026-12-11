import { evaluateExcavationDewater } from '../../modules/construction-scale/excavation-dewater';

describe('evaluateExcavationDewater', () => {
  it('classifies NORMAL, WARNING (>= 35), and CRITICAL (>= 60) cm', () => {
    expect(evaluateExcavationDewater(21.0).severity).toBe('NORMAL');
    expect(evaluateExcavationDewater(47.5).severity).toBe('WARNING');
    const crit = evaluateExcavationDewater(72.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateExcavationDewater(-1)).toThrow('headCm');
  });
});
