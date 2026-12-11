import { evaluateWaterCementRatio } from '../../modules/construction-scale/water-cement-ratio';

describe('evaluateWaterCementRatio', () => {
  it('classifies NORMAL, WARNING (>= 48), and CRITICAL (>= 55) %', () => {
    expect(evaluateWaterCementRatio(28.8).severity).toBe('NORMAL');
    expect(evaluateWaterCementRatio(51.5).severity).toBe('WARNING');
    const crit = evaluateWaterCementRatio(66.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateWaterCementRatio(-1)).toThrow('wcRatioPct');
  });
});
