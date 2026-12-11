import { calculateExcavatorDieselExcess } from '../../modules/construction-scale/excavator-diesel-excess';

describe('calculateExcavatorDieselExcess', () => {
  it('waives allowance up to 120 and calculates billable overage', () => {
    expect(calculateExcavatorDieselExcess(120).netPayable).toBe(0);
    const billed = calculateExcavatorDieselExcess(130);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(1008.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateExcavatorDieselExcess(-5)).toThrow('litersUsed');
  });
});
