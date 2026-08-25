import type { TrainingSessionSummary as Summary } from '../core/trainingSession'
import { SLOTS, SLOT_LABELS } from '../core/pegs'
import { STRENGTH_LABELS } from '../core/strength'

type SessionSummaryProps = {
  summary: Summary
  onStartNewTrainingSession: () => void
}

export function TrainingSessionSummary({ summary, onStartNewTrainingSession }: SessionSummaryProps) {
  return (
    <section className="training-session-summary" aria-labelledby="training-session-summary-heading">
      <h3 id="training-session-summary-heading">Training session</h3>

      <p className="training-session-count">
        You drilled {summary.pegsAttempted} {summary.pegsAttempted === 1 ? 'peg' : 'pegs'}.
      </p>

      {/* Per slot, so the user can see whether it is people, actions or objects
          that let them down. */}
      <table className="training-session-tally" aria-label="Hits and misses per slot">
        <thead>
          <tr>
            <th scope="col">Slot</th>
            <th scope="col">Right</th>
            <th scope="col">Wrong</th>
          </tr>
        </thead>
        <tbody>
          {SLOTS.map((slot) => (
            <tr key={slot}>
              <th scope="row">{SLOT_LABELS[slot]}</th>
              <td>{summary.perSlot[slot].hits}</td>
              <td>{summary.perSlot[slot].misses}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {summary.strengthChanges.length === 0 ? (
        <p className="training-session-no-change">No peg changed strength this session.</p>
      ) : (
        <>
          <h4 id="training-session-changes-heading">Pegs that changed strength</h4>
          <ul className="training-session-changes" aria-labelledby="training-session-changes-heading">
            {summary.strengthChanges.map((change) => (
              <li key={change.pegKey}>
                <span className="training-session-change-peg">{change.pegKey}</span>{' '}
                {STRENGTH_LABELS[change.from]} &rarr; {STRENGTH_LABELS[change.to]}
              </li>
            ))}
          </ul>
        </>
      )}

      <button type="button" onClick={onStartNewTrainingSession}>
        Start a new training session
      </button>
    </section>
  )
}
