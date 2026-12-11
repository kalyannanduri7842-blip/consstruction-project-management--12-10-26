import { calculateDebrisMuckHaulage } from '../../modules/construction-scale/debris-muck-haulage';

describe('calculateDebrisMuckHaulage', () => {
  it('waives allowance up to 20 and calculates billable overage', () => {
    expect(calculateDebrisMuckHaulage(20).netPayable).toBe(0);
    const billed = calculateDebrisMuckHaulage(30);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(25960.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateDebrisMuckHaulage(-5)).toThrow('tipperLoads');
  });
});
