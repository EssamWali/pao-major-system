import { SLOTS, type PegKey, type Slot } from './pegs'

/** One graded response to one slot of one peg. Attempts are per slot, never per
 *  peg: per-slot data cannot be reconstructed from per-peg data later. */
export type Attempt = {
  pegKey: PegKey
  slot: Slot
  correct: boolean
  at: string
}

export type Grades = Record<Slot, boolean>

/**
 * One Attempt per slot, recorded the moment the peg is revealed and graded.
 * Attempts are per slot, never per peg: a user will have pegs whose person is
 * solid and whose object never sticks, and per-slot data cannot be
 * reconstructed from per-peg data afterwards.
 */
export function recordAttempts(
  attempts: Attempt[],
  pegKey: PegKey,
  grades: Grades,
  at: string,
): Attempt[] {
  return [...attempts, ...SLOTS.map((slot) => ({ pegKey, slot, correct: grades[slot], at }))]
}

/**
 * Re-grading a slot rewrites the attempt already recorded for it rather than
 * adding a second one. The user is the only authority on whether the image
 * fired, and changing their mind is not a new attempt.
 */
export function regradeAttempt(
  attempts: Attempt[],
  pegKey: PegKey,
  slot: Slot,
  at: string,
  correct: boolean,
): Attempt[] {
  return attempts.map((attempt) =>
    attempt.pegKey === pegKey && attempt.slot === slot && attempt.at === at
      ? { ...attempt, correct }
      : attempt,
  )
}
