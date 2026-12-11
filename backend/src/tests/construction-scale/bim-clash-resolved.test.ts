import { computeBimClashResolved } from '../../modules/construction-scale/bim-clash-resolved';

describe('computeBimClashResolved', () => {
  it('computes ratio KPI against 95% SLA benchmark', () => {
    expect(computeBimClashResolved(99, 100).meetsTarget).toBe(true);
    expect(computeBimClashResolved(87, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeBimClashResolved(10, 0)).toThrow('detectedClashes');
  });
});
