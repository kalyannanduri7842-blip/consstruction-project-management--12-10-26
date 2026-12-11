import { calculateConcreteBoomPump } from '../../modules/construction-scale/concrete-boom-pump';

describe('calculateConcreteBoomPump', () => {
  it('waives allowance up to 2 and calculates billable overage', () => {
    expect(calculateConcreteBoomPump(2).netPayable).toBe(0);
    const billed = calculateConcreteBoomPump(12);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(35000);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateConcreteBoomPump(-5)).toThrow('hours');
  });
});
