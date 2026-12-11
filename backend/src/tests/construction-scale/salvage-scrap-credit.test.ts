import { allocateSalvageScrapCredit } from '../../modules/construction-scale/salvage-scrap-credit';

describe('allocateSalvageScrapCredit', () => {
  it('allocates 60%/25% and residual cleanly with penny-exact sum', () => {
    expect(allocateSalvageScrapCredit(1000)).toEqual({
      ownerCreditInr: 600.0,
      siteWelfareFundInr: 250.0,
      disposalHandlingInr: 150.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateSalvageScrapCredit(-1)).toThrow('grossAmount');
  });
});
