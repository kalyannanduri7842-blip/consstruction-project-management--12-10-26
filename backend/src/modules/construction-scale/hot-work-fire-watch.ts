export interface HotWorkFireWatchInput {
  extinguisherStaged: boolean;
  fireBlanketPlaced: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Requires spark blanket and extinguisher before issuing hot-work PTW.
 */
export function verifyHotWorkFireWatch(input: HotWorkFireWatchInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.extinguisherStaged) blockers.push('EXTINGUISHER_MISSING');
  if (!input.fireBlanketPlaced) blockers.push('SPARK_BLANKET_MISSING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
