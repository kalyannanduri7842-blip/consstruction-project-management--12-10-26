import { calculateClashRescanFee } from '../../modules/construction-scale/clash-rescan-fee';

describe('calculateClashRescanFee', () => {
  it('waives allowance up to 2 and calculates billable overage', () => {
    expect(calculateClashRescanFee(2).netPayable).toBe(0);
    const billed = calculateClashRescanFee(12);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(47200.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateClashRescanFee(-5)).toThrow('revisions');
  });
});
