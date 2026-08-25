import { PEGS_TO_UNLOCK, pegsUntilUnlock } from '../core/drill'
import type { PegBook } from '../core/pegs'

type DrillProps = {
  pegs: PegBook
}

export function Drill({ pegs }: DrillProps) {
  const toGo = pegsUntilUnlock(pegs)

  return (
    <section className="drill" aria-labelledby="drill-heading">
      <h2 id="drill-heading">Drill</h2>
      {toGo > 0 ? <DrillLock toGo={toGo} /> : <p>Ready to drill.</p>}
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
