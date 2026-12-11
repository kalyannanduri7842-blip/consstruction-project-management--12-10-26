import { evaluateSlabDeflectionMm } from '../../modules/construction-scale/slab-deflection-mm';

describe('evaluateSlabDeflectionMm', () => {
  it('classifies NORMAL, WARNING (>= 14), and CRITICAL (>= 22) mm', () => {
    expect(evaluateSlabDeflectionMm(8.4).severity).toBe('NORMAL');
    expect(evaluateSlabDeflectionMm(18.0).severity).toBe('WARNING');
    const crit = evaluateSlabDeflectionMm(26.4);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateSlabDeflectionMm(-1)).toThrow('deflectionMm');
  });
});
