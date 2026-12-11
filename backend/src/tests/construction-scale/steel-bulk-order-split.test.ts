import { allocateSteelBulkOrderSplit } from '../../modules/construction-scale/steel-bulk-order-split';

describe('allocateSteelBulkOrderSplit', () => {
  it('allocates 76%/16% and residual cleanly with penny-exact sum', () => {
    expect(allocateSteelBulkOrderSplit(1000)).toEqual({
      millBaseCostInr: 760.0,
      fabricationBendInr: 160.0,
      siteFreightInr: 80.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateSteelBulkOrderSplit(-1)).toThrow('grossAmount');
  });
});
