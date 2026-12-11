export interface ElectricalLotoTagInput {
  lotoLocksRemoved: boolean;
  meggerTestPassed: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Enforces LOTO clearance and Megger insulation test before breaker close.
 */
export function verifyElectricalLotoTag(input: ElectricalLotoTagInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.lotoLocksRemoved) blockers.push('LOTO_LOCK_ACTIVE');
  if (!input.meggerTestPassed) blockers.push('INSULATION_FAULT');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
