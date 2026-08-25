import type { PegBook } from './pegs'
import { countDrillablePegs } from './pegs'

/** Five Drillable pegs unlock the Drill. Below that there is not enough of a
 *  system to practise against. */
export const PEGS_TO_UNLOCK = 5

export function pegsUntilUnlock(pegs: PegBook): number {
  return Math.max(0, PEGS_TO_UNLOCK - countDrillablePegs(pegs))
}

export function isDrillUnlocked(pegs: PegBook): boolean {
  return pegsUntilUnlock(pegs) === 0
}
