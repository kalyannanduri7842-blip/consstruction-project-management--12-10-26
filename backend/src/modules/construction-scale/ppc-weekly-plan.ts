export interface PpcWeeklyPlanKpi {
  completedTasks: number;
  committedTasks: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Measures percentage of weekly committed construction tasks finished.
 */
export function computePpcWeeklyPlan(completedTasks: number, committedTasks: number): PpcWeeklyPlanKpi {
  if (completedTasks < 0 || committedTasks <= 0) {
    throw new Error('completedTasks must be non-negative and committedTasks strictly positive');
  }
  const ratePct = Number(((completedTasks / committedTasks) * 100).toFixed(2));
  return {
    completedTasks,
    committedTasks,
    ratePct,
    meetsTarget: ratePct >= 85,
  };
}
