import { allocateImportFacadeLanded } from '../../modules/construction-scale/import-facade-landed';

describe('allocateImportFacadeLanded', () => {
  it('allocates 68%/22% and residual cleanly with penny-exact sum', () => {
    expect(allocateImportFacadeLanded(1000)).toEqual({
      fobPanelCostInr: 680.0,
      customsDutyInr: 220.0,
      inlandDrayageInr: 100.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateImportFacadeLanded(-1)).toThrow('grossAmount');
  });
});
