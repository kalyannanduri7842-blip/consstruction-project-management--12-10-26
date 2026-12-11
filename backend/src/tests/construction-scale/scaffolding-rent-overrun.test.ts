import { calculateScaffoldingRentOverrun } from '../../modules/construction-scale/scaffolding-rent-overrun';

describe('calculateScaffoldingRentOverrun', () => {
  it('waives allowance up to 30 and calculates billable overage', () => {
    expect(calculateScaffoldingRentOverrun(30).netPayable).toBe(0);
    const billed = calculateScaffoldingRentOverrun(40);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(10030.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateScaffoldingRentOverrun(-5)).toThrow('daysHeld');
  });
});
