import { evaluateRebarWastageRate } from '../../modules/construction-scale/rebar-wastage-rate';

describe('evaluateRebarWastageRate', () => {
  it('classifies NORMAL, WARNING (>= 3), and CRITICAL (>= 5) %', () => {
    expect(evaluateRebarWastageRate(1.8).severity).toBe('NORMAL');
    expect(evaluateRebarWastageRate(4.0).severity).toBe('WARNING');
    const crit = evaluateRebarWastageRate(6.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateRebarWastageRate(-1)).toThrow('scrapPct');
  });
});
