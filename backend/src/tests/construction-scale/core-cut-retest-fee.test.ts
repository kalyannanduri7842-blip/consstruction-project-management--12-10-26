import { calculateCoreCutRetestFee } from '../../modules/construction-scale/core-cut-retest-fee';

describe('calculateCoreCutRetestFee', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculateCoreCutRetestFee(0).netPayable).toBe(0);
    const billed = calculateCoreCutRetestFee(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(53100.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateCoreCutRetestFee(-5)).toThrow('coresExtracted');
  });
});
