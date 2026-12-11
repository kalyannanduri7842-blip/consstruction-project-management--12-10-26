import { evaluateCube7dEarlyGain } from '../../modules/construction-scale/cube-7d-early-gain';

describe('evaluateCube7dEarlyGain', () => {
  it('classifies NORMAL, WARNING (<= 21), and CRITICAL (<= 17) MPa', () => {
    expect(evaluateCube7dEarlyGain(29.4).severity).toBe('NORMAL');
    expect(evaluateCube7dEarlyGain(19.0).severity).toBe('WARNING');
    const crit = evaluateCube7dEarlyGain(11.9);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateCube7dEarlyGain(-1)).toThrow('earlyMpa');
  });
});
