import type { Attempt } from './attempts'
import { SLOTS, type PegKey, type Slot } from './pegs'
import { strengthByPeg, type PegStrength } from './strength'

/**
 * A Training Session is a continuous run of drills, ended explicitly by the
 * user rather than by a fixed length. It is held only while the app is open:
 * what persists is the attempts it produced.
 *
 * The session records how much history existed when it began, and how strong
 * every peg was at that moment - all that is needed to report what moved while
 * it ran. It counts attempts rather than comparing timestamps, so two drills a
 * millisecond apart can never be confused for one another.
 */
export type TrainingSession = {
  attemptsAtStart: number
  strengthAtStart: Record<PegKey, PegStrength>
}

export type SlotTally = { hits: number; misses: number }

export type StrengthChange = {
  pegKey: PegKey
  from: PegStrength
  to: PegStrength
}

export type TrainingSessionSummary = {
  pegsAttempted: number
  perSlot: Record<Slot, SlotTally>
  strengthChanges: StrengthChange[]
}

export function startTrainingSession(attempts: Attempt[]): TrainingSession {
  return { attemptsAtStart: attempts.length, strengthAtStart: strengthByPeg(attempts) }
}

/** The attempts this session produced. */
export function attemptsInTrainingSession(attempts: Attempt[], trainingSession: TrainingSession): Attempt[] {
  return attempts.slice(trainingSession.attemptsAtStart)
}

/**
 * What happened in this session only, never all time. Per-slot tallies are what
 * tell a user whether it is people, actions or objects letting them down, and
 * the strength changes are what turn a session into visible progress rather
 * than a pile of answers.
 */
export function summarizeTrainingSession(attempts: Attempt[], trainingSession: TrainingSession): TrainingSessionSummary {
  const inSession = attemptsInTrainingSession(attempts, trainingSession)

  const perSlot = Object.fromEntries(
    SLOTS.map((slot) => [slot, { hits: 0, misses: 0 }]),
  ) as Record<Slot, SlotTally>

  const pegsAttempted = new Set<PegKey>()
  for (const attempt of inSession) {
    pegsAttempted.add(attempt.pegKey)
    const tally = perSlot[attempt.slot]
    if (attempt.correct) tally.hits += 1
    else tally.misses += 1
  }

  const now = strengthByPeg(attempts)
  const strengthChanges: StrengthChange[] = []
  for (const pegKey of [...pegsAttempted].sort()) {
    const from = trainingSession.strengthAtStart[pegKey] ?? 'untried'
    const to = now[pegKey] ?? 'untried'
    if (from !== to) strengthChanges.push({ pegKey, from, to })
  }

  return { pegsAttempted: pegsAttempted.size, perSlot, strengthChanges }
}
