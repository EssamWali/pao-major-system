import type { Attempt } from './document'
import { PEG_KEYS, SLOTS, type PegKey, type Slot } from './pegs'

/**
 * How reliably a user recalls a peg. Derived from attempt history on every
 * read and never stored: strength is a view of the history, and a stored copy
 * could disagree with it.
 */
export type PegStrength = 'untried' | 'weak' | 'learning' | 'solid'

export const STRENGTH_LABELS: Record<PegStrength, string> = {
  untried: 'Untried',
  weak: 'Weak',
  learning: 'Learning',
  solid: 'Solid',
}

/** How many recent attempts a slot is judged over. */
const RECENT_ATTEMPTS = 5

/** How many consecutive hits on every slot make a peg Solid. */
const RUNNING_HITS_FOR_SOLID = 3

type SlotHistories = Record<Slot, boolean[]>

export function pegStrength(attempts: Attempt[], pegKey: PegKey): PegStrength {
  return strengthOf(historiesFor(attempts, pegKey))
}

/** Every peg's strength in one pass, for the Progress grid. */
export function strengthByPeg(attempts: Attempt[]): Record<PegKey, PegStrength> {
  const histories = new Map<PegKey, SlotHistories>()

  for (const attempt of attempts) {
    let history = histories.get(attempt.pegKey)
    if (!history) {
      history = { person: [], action: [], object: [] }
      histories.set(attempt.pegKey, history)
    }
    history[attempt.slot].push(attempt.correct)
  }

  const strengths: Record<PegKey, PegStrength> = {}
  for (const key of PEG_KEYS) {
    const history = histories.get(key)
    strengths[key] = history ? strengthOf(history) : 'untried'
  }
  for (const [key, history] of histories) {
    if (!(key in strengths)) strengths[key] = strengthOf(history)
  }
  return strengths
}

function historiesFor(attempts: Attempt[], pegKey: PegKey): SlotHistories {
  const histories: SlotHistories = { person: [], action: [], object: [] }
  for (const attempt of attempts) {
    if (attempt.pegKey === pegKey) histories[attempt.slot].push(attempt.correct)
  }
  return histories
}

/**
 * A peg is only as strong as its weakest slot, which is what "any slot" and
 * "every slot" below are for: a peg whose person is perfect and whose object
 * always fails is a broken peg, not a two-thirds-working one.
 */
function strengthOf(histories: SlotHistories): PegStrength {
  if (SLOTS.every((slot) => histories[slot].length === 0)) return 'untried'
  if (SLOTS.some((slot) => isSlotWeak(histories[slot]))) return 'weak'
  if (SLOTS.every((slot) => isSlotSolid(histories[slot]))) return 'solid'
  return 'learning'
}

function isSlotWeak(history: boolean[]): boolean {
  const recent = history.slice(-RECENT_ATTEMPTS)
  if (recent.length === 0) return false
  const hits = recent.filter(Boolean).length
  return hits / recent.length < 0.5
}

function isSlotSolid(history: boolean[]): boolean {
  if (history.length < RUNNING_HITS_FOR_SOLID) return false
  return history.slice(-RUNNING_HITS_FOR_SOLID).every(Boolean)
}
