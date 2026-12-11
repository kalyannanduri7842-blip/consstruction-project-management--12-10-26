import { calculateWaterTankerSupply } from '../../modules/construction-scale/water-tanker-supply';

describe('calculateWaterTankerSupply', () => {
  it('waives allowance up to 10 and calculates billable overage', () => {
    expect(calculateWaterTankerSupply(10).netPayable).toBe(0);
    const billed = calculateWaterTankerSupply(20);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(11550.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateWaterTankerSupply(-5)).toThrow('tankers');
  });
});
