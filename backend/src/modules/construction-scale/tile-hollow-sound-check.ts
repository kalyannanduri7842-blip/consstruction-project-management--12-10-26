export interface TileHollowSoundCheckInput {
  zeroHollowTiles: boolean;
  laserLevelPassed: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks room handover until acoustic tap test clears adhesive bonding.
 */
export function verifyTileHollowSoundCheck(input: TileHollowSoundCheckInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.zeroHollowTiles) blockers.push('HOLLOW_ADHESIVE_GAP');
  if (!input.laserLevelPassed) blockers.push('FLOOR_UNLEVEL');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
