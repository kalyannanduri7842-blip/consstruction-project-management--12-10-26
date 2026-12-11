export interface HvacPackageAllocationSplit {
  chillerEquipmentInr: number;
  ductAndPipingInr: number;
  bmsAndTestingInr: number;
}

/**
 * Allocates turnkey HVAC package value into chillers, piping, and BMS controls.
 */
export function allocateHvacPackageAllocation(grossAmount: number): HvacPackageAllocationSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const chillerEquipmentInr = Number((grossAmount * (55 / 100)).toFixed(2));
  const ductAndPipingInr = Number((grossAmount * (30 / 100)).toFixed(2));
  const bmsAndTestingInr = Number(Math.max(0, grossAmount - chillerEquipmentInr - ductAndPipingInr).toFixed(2));
  return { chillerEquipmentInr, ductAndPipingInr, bmsAndTestingInr };
}
