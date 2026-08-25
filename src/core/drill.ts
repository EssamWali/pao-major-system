import { countDrillablePegs, drillablePegKeys, type PaoSystem, type PegKey } from './pegs'

/** Five Drillable pegs unlock the Drill. Below that there is not enough of a
 *  system to practise against. */
export const PEGS_TO_UNLOCK = 5

export function pegsUntilUnlock(pegs: PaoSystem): number {
  return Math.max(0, PEGS_TO_UNLOCK - countDrillablePegs(pegs))
}

/**
 * Uniform random across the Drillable pegs, with the single constraint that the
 * peg just answered is not handed straight back. Weakness-weighted selection is
 * out of scope, which is why every Attempt is recorded from the first drill:
 * adding weighting later starts with real history rather than a cold start.
 */
export function chooseNextPeg(pegs: PaoSystem, previous: PegKey | null): PegKey | null {
  const drillable = drillablePegKeys(pegs)
  if (drillable.length === 0) return null

  const candidates = drillable.length > 1 ? drillable.filter((key) => key !== previous) : drillable
  return candidates[Math.floor(Math.random() * candidates.length)] ?? candidates[0]
}
