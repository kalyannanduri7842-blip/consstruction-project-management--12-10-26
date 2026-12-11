export interface DigitalTwinCapexSplit {
  bimLicensingInr: number;
  concreteSensorsInr: number;
  dronePhotogrammetryInr: number;
}

/**
 * Splits digitalization spend across BIM seats, IoT concrete sensors, and drones.
 */
export function allocateDigitalTwinCapex(grossAmount: number): DigitalTwinCapexSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const bimLicensingInr = Number((grossAmount * (50 / 100)).toFixed(2));
  const concreteSensorsInr = Number((grossAmount * (30 / 100)).toFixed(2));
  const dronePhotogrammetryInr = Number(Math.max(0, grossAmount - bimLicensingInr - concreteSensorsInr).toFixed(2));
  return { bimLicensingInr, concreteSensorsInr, dronePhotogrammetryInr };
}
