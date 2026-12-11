import { evaluateSiteNoiseDecibel } from '../../modules/construction-scale/site-noise-decibel';

describe('evaluateSiteNoiseDecibel', () => {
  it('classifies NORMAL, WARNING (>= 75), and CRITICAL (>= 85) dBA', () => {
    expect(evaluateSiteNoiseDecibel(45.0).severity).toBe('NORMAL');
    expect(evaluateSiteNoiseDecibel(80.0).severity).toBe('WARNING');
    const crit = evaluateSiteNoiseDecibel(102.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateSiteNoiseDecibel(-1)).toThrow('noiseDba');
  });
});
