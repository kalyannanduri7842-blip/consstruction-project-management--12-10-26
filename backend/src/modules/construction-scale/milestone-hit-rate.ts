export interface MilestoneHitRateKpi {
  milestonesMet: number;
  totalMilestones: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks major contractual milestones met on baseline dates.
 */
export function computeMilestoneHitRate(milestonesMet: number, totalMilestones: number): MilestoneHitRateKpi {
  if (milestonesMet < 0 || totalMilestones <= 0) {
    throw new Error('milestonesMet must be non-negative and totalMilestones strictly positive');
  }
  const ratePct = Number(((milestonesMet / totalMilestones) * 100).toFixed(2));
  return {
    milestonesMet,
    totalMilestones,
    ratePct,
    meetsTarget: ratePct >= 85,
  };
}
