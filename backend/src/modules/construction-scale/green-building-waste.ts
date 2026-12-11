export interface GreenBuildingWasteKpi {
  recycledTons: number;
  totalWasteTons: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures concrete/steel/wood scrap recycled toward IGBC/LEED points.
 */
export function computeGreenBuildingWaste(recycledTons: number, totalWasteTons: number): GreenBuildingWasteKpi {
  if (recycledTons < 0 || totalWasteTons <= 0) {
    throw new Error('recycledTons must be non-negative and totalWasteTons strictly positive');
  }
  const ratePct = Number(((recycledTons / totalWasteTons) * 100).toFixed(2));
  return {
    recycledTons,
    totalWasteTons,
    ratePct,
    meetsTarget: ratePct >= 75,
  };
}
