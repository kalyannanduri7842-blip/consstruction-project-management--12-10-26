import { evaluateAggregateFlakiness } from '../../modules/construction-scale/aggregate-flakiness';

describe('evaluateAggregateFlakiness', () => {
  it('classifies NORMAL, WARNING (>= 25), and CRITICAL (>= 35) %', () => {
    expect(evaluateAggregateFlakiness(15.0).severity).toBe('NORMAL');
    expect(evaluateAggregateFlakiness(30.0).severity).toBe('WARNING');
    const crit = evaluateAggregateFlakiness(42.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateAggregateFlakiness(-1)).toThrow('flakinessPct');
  });
});
