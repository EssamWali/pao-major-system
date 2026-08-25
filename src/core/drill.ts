import { countDrillablePegs, drillablePegKeys, type PegBook, type PegKey } from './pegs'

/** Five Drillable pegs unlock the Drill. Below that there is not enough of a
 *  system to practise against. */
export const PEGS_TO_UNLOCK = 5

export function pegsUntilUnlock(pegs: PegBook): number {
  return Math.max(0, PEGS_TO_UNLOCK - countDrillablePegs(pegs))
}

export function isDrillUnlocked(pegs: PegBook): boolean {
  return pegsUntilUnlock(pegs) === 0
}

/**
 * Uniform random across the Drillable pegs, with the single constraint that the
 * peg just answered is not handed straight back. Weakness-weighted selection is
 * out of scope, which is why every Attempt is recorded from the first drill:
 * adding weighting later starts with real history rather than a cold start.
 */
export function chooseNextPeg(
  pegs: PegBook,
  previous: PegKey | null,
  random: () => number = Math.random,
): PegKey | null {
  const drillable = drillablePegKeys(pegs)
  if (drillable.length === 0) return null

  const candidates = drillable.length > 1 ? drillable.filter((key) => key !== previous) : drillable
  return candidates[Math.floor(random() * candidates.length)] ?? candidates[0]
}
