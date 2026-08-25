import { useEffect, useState } from 'react'
import { PEGS_TO_UNLOCK, chooseNextPeg, pegsUntilUnlock } from '../core/drill'
import { matchesAnswer } from '../core/normalize'
import { EMPTY_PEG, SLOTS, SLOT_LABELS, type Peg, type PaoSystem, type PegKey, type Slot } from '../core/pegs'
import { CommittingInput } from '../components/CommittingInput'
import type { Grades } from '../core/attempts'
import type { TrainingSessionSummary as Summary, TrainingSession } from '../core/trainingSession'
import { TrainingSessionSummary } from './TrainingSessionSummary'

type DrillProps = {
  pegs: PaoSystem
  trainingSession: TrainingSession | null
  summary: Summary | null
  /** The peg being asked about, held above this screen so that stepping over
   *  to Setup and back neither loses the question nor forgets which peg was
   *  just answered. */
  servedPeg: PegKey | null
  onServePeg: (pegKey: PegKey | null) => void
  onGrade: (pegKey: PegKey, grades: Grades, at: string) => void
  onRegrade: (pegKey: PegKey, slot: Slot, at: string, correct: boolean) => void
  onWriteSlot: (pegKey: PegKey, slot: Slot, value: string) => void
  onStartTraining: () => void
  onEndTraining: () => void
}

type DrillLoopProps = Omit<DrillProps, 'trainingSession' | 'summary' | 'onStartTraining' | 'onEndTraining'>

type Answers = Record<Slot, string>

const NO_ANSWERS: Answers = { person: '', action: '', object: '' }

/** The revealed peg, the grades standing against it, and the timestamp the
 *  attempts were recorded under so an override can find them again. */
type Reveal = {
  grades: Grades
  at: string
}

export function Drill({
  pegs,
  trainingSession,
  summary,
  servedPeg,
  onServePeg,
  onGrade,
  onRegrade,
  onWriteSlot,
  onStartTraining,
  onEndTraining,
}: DrillProps) {
  const toGo = pegsUntilUnlock(pegs)
  const unlocked = toGo === 0
  const running = trainingSession !== null

  // A Training Session begins the moment there is something to drill, and ends
  // only when the user says so.
  useEffect(() => {
    if (unlocked && !running && summary === null) onStartTraining()
  }, [unlocked, running, summary, onStartTraining])

  return (
    <section className="drill" aria-labelledby="drill-heading">
      <h2 id="drill-heading">Drill</h2>
      {/* A session's summary is owed to the user whatever state the pegs are
          in - including when an edit has just re-locked the Drill under it. */}
      {summary !== null && <TrainingSessionSummary summary={summary} onStartNewTrainingSession={onStartTraining} />}
      {!unlocked && <DrillLock toGo={toGo} />}
      {unlocked && summary === null && running && (
        <DrillLoop
          pegs={pegs}
          servedPeg={servedPeg}
          onServePeg={onServePeg}
          onGrade={onGrade}
          onRegrade={onRegrade}
          onWriteSlot={onWriteSlot}
        />
      )}

      {/* The session length is the user's to choose, and nothing else ends it -
          not even an edit that drops the system back below five Drillable pegs
          and re-locks the Drill around an open session. */}
      {running && (
        <button type="button" className="end-training" onClick={onEndTraining}>
          End training
        </button>
      )}
    </section>
  )
}

/**
 * The lock is visible rather than hidden. A user who cannot yet drill should
 * still see that drilling exists and know exactly what unlocks it: a hidden
 * door is confusing, a locked one with a count on it is motivating.
 */
function DrillLock({ toGo }: { toGo: number }) {
  return (
    <p className="drill-lock" role="status">
      Complete {PEGS_TO_UNLOCK} pegs to start drilling &mdash; {toGo} to go.
    </p>
  )
}

function DrillLoop({ pegs, servedPeg, onServePeg, onGrade, onRegrade, onWriteSlot }: DrillLoopProps) {
  const [answers, setAnswers] = useState<Answers>(NO_ANSWERS)
  const [reveal, setReveal] = useState<Reveal | null>(null)
  const pegKey = servedPeg

  // Fills an empty prompt only - never replaces a live one, so an inline edit
  // that empties the peg cannot pull the question out from under the user.
  useEffect(() => {
    if (pegKey === null) onServePeg(chooseNextPeg(pegs, null))
  }, [pegKey, pegs, onServePeg])

  if (pegKey === null) {
    return <p className="drill-lock">Finding a peg to ask about&hellip;</p>
  }

  // An inline edit can empty a slot, or the whole peg. The prompt stays put
  // until the user moves on; the next choice simply will not include it.
  const current: Peg = pegs[pegKey] ?? EMPTY_PEG

  function revealPeg(peg: Peg) {
    const grades = Object.fromEntries(
      SLOTS.map((slot) => [slot, matchesAnswer(answers[slot], peg[slot])]),
    ) as Grades
    const at = new Date().toISOString()
    setReveal({ grades, at })
    onGrade(pegKey!, grades, at)
  }

  function regrade(slot: Slot, correct: boolean) {
    if (!reveal) return
    setReveal({ ...reveal, grades: { ...reveal.grades, [slot]: correct } })
    onRegrade(pegKey!, slot, reveal.at, correct)
  }

  function nextPeg() {
    onServePeg(chooseNextPeg(pegs, pegKey))
    setAnswers(NO_ANSWERS)
    setReveal(null)
  }

  return (
    <div className="drill-loop">
      <p className="drill-prompt">Recall the peg for</p>
      {/* No Phonetic Hint anywhere here: for 71 the consonant skeleton would
          hand the user most of their own answer. */}
      <h3 className="drill-number">{pegKey}</h3>

      {reveal === null ? (
        <form
          className="drill-answers"
          onSubmit={(event) => {
            event.preventDefault()
            revealPeg(current)
          }}
        >
          {SLOTS.map((slot) => (
            <p className="drill-answer" key={slot}>
              <label htmlFor={`drill-${slot}`}>{SLOT_LABELS[slot]}</label>
              <input
                id={`drill-${slot}`}
                type="text"
                autoComplete="off"
                value={answers[slot]}
                onChange={(event) => setAnswers({ ...answers, [slot]: event.target.value })}
              />
            </p>
          ))}
          <button type="submit">Reveal all three</button>
        </form>
      ) : (
        <div className="drill-reveal">
          {SLOTS.map((slot) => (
            <RevealedSlot
              key={slot}
              slot={slot}
              answer={answers[slot]}
              pegKey={pegKey}
              stored={current[slot]}
              correct={reveal.grades[slot]}
              onRegrade={(correct) => regrade(slot, correct)}
              onWriteSlot={onWriteSlot}
            />
          ))}
          <button type="button" onClick={nextPeg}>
            Next peg
          </button>
        </div>
      )}

    </div>
  )
}

type RevealedSlotProps = {
  slot: Slot
  pegKey: PegKey
  answer: string
  stored: string
  correct: boolean
  onRegrade: (correct: boolean) => void
  onWriteSlot: (pegKey: PegKey, slot: Slot, value: string) => void
}

/**
 * The user's answer beside the stored peg, with a pre-filled verdict that is
 * always theirs to overrule.
 *
 * The stored word is editable here because the drill is precisely where a bad
 * peg is discovered. If fixing it meant finding row 88 of a hundred-row table
 * and finding the way back, the user would shrug and carry on failing that peg
 * indefinitely. The edit does not touch the peg's attempts: a visible
 * discontinuity the user can explain beats history that quietly vanishes.
 */
function RevealedSlot({
  slot,
  pegKey,
  answer,
  stored,
  correct,
  onRegrade,
  onWriteSlot,
}: RevealedSlotProps) {
  return (
    <div
      className={`revealed-slot ${correct ? 'is-correct' : 'is-incorrect'}`}
      role="group"
      aria-label={SLOT_LABELS[slot]}
    >
      <p className="revealed-slot-name" aria-hidden="true">
        {SLOT_LABELS[slot]}
      </p>
      <p className="revealed-answer">
        <span className="revealed-label">You said</span>
        <span className="revealed-value">{answer.trim() === '' ? '(nothing)' : answer}</span>
      </p>
      <p className="revealed-stored">
        <span className="revealed-label">Your peg</span>
        <CommittingInput
          className="revealed-edit"
          label={`Edit ${SLOT_LABELS[slot]} for ${pegKey}`}
          value={stored}
          onCommit={(value) => onWriteSlot(pegKey, slot, value)}
        />
      </p>
      <label className="revealed-grade">
        <input
          type="checkbox"
          checked={correct}
          onChange={(event) => onRegrade(event.target.checked)}
        />
        {SLOT_LABELS[slot]} correct
      </label>
    </div>
  )
}
