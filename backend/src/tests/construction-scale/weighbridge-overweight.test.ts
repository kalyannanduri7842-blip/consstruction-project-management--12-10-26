import { calculateWeighbridgeOverweight } from '../../modules/construction-scale/weighbridge-overweight';

describe('calculateWeighbridgeOverweight', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculateWeighbridgeOverweight(0).netPayable).toBe(0);
    const billed = calculateWeighbridgeOverweight(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(12000.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateWeighbridgeOverweight(-5)).toThrow('excessTons');
  });
});
