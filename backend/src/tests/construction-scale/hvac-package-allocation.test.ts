import { allocateHvacPackageAllocation } from '../../modules/construction-scale/hvac-package-allocation';

describe('allocateHvacPackageAllocation', () => {
  it('allocates 55%/30% and residual cleanly with penny-exact sum', () => {
    expect(allocateHvacPackageAllocation(1000)).toEqual({
      chillerEquipmentInr: 550.0,
      ductAndPipingInr: 300.0,
      bmsAndTestingInr: 150.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateHvacPackageAllocation(-1)).toThrow('grossAmount');
  });
});
