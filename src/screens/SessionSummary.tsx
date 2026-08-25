import type { SessionSummary as Summary } from '../core/session'
import { SLOTS, SLOT_LABELS } from '../core/pegs'
import { STRENGTH_LABELS } from '../core/strength'

type SessionSummaryProps = {
  summary: Summary
  onStartNewSession: () => void
}

export function SessionSummary({ summary, onStartNewSession }: SessionSummaryProps) {
  return (
    <section className="session-summary" aria-labelledby="session-summary-heading">
      <h3 id="session-summary-heading">Training session</h3>

      <p className="session-count">
        You drilled {summary.pegsAttempted} {summary.pegsAttempted === 1 ? 'peg' : 'pegs'}.
      </p>

      {/* Per slot, so the user can see whether it is people, actions or objects
          that let them down. */}
      <table className="session-tally" aria-label="Hits and misses per slot">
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
        <p className="session-no-change">No peg changed strength this session.</p>
      ) : (
        <>
          <h4 id="session-changes-heading">Pegs that changed strength</h4>
          <ul className="session-changes" aria-labelledby="session-changes-heading">
            {summary.strengthChanges.map((change) => (
              <li key={change.pegKey}>
                <span className="session-change-peg">{change.pegKey}</span>{' '}
                {STRENGTH_LABELS[change.from]} &rarr; {STRENGTH_LABELS[change.to]}
              </li>
            ))}
          </ul>
        </>
      )}

      <button type="button" onClick={onStartNewSession}>
        Start a new training session
      </button>
    </section>
  )
}
