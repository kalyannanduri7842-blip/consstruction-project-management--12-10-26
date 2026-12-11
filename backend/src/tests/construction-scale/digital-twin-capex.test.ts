import { allocateDigitalTwinCapex } from '../../modules/construction-scale/digital-twin-capex';

describe('allocateDigitalTwinCapex', () => {
  it('allocates 50%/30% and residual cleanly with penny-exact sum', () => {
    expect(allocateDigitalTwinCapex(1000)).toEqual({
      bimLicensingInr: 500.0,
      concreteSensorsInr: 300.0,
      dronePhotogrammetryInr: 200.0,
    });
  });

  it('rejects negative gross amount', () => {
    expect(() => allocateDigitalTwinCapex(-1)).toThrow('grossAmount');
  });
});
