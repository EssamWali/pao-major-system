import { useMemo } from 'react'
import type { Attempt } from '../core/attempts'
import { PEG_KEYS, type PegKey } from '../core/pegs'
import { STRENGTH_LABELS, strengthByPeg, type PegStrength } from '../core/strength'

type ProgressProps = {
  attempts: Attempt[]
  onOpenPeg: (pegKey: PegKey) => void
}

/**
 * Four colours, chosen to read on either theme. Untried is deliberately far
 * from Weak: a peg never drilled and a peg repeatedly failed call for
 * completely different responses - practise the first, rewrite the second -
 * and a grid that conflates them is worse than no grid.
 *
 * The strength is also in each cell's accessible name, so nothing here depends
 * on being able to tell the colours apart.
 */
const STRENGTH_COLOURS: Record<PegStrength, string> = {
  untried: '#dcdfe6',
  weak: '#e8836f',
  learning: '#ecc46b',
  solid: '#63b97e',
}

export function Progress({ attempts, onOpenPeg }: ProgressProps) {
  const strengths = useMemo(() => strengthByPeg(attempts), [attempts])

  return (
    <section className="progress" aria-labelledby="progress-heading">
      <h2 id="progress-heading">Progress</h2>
      <p className="progress-explanation">
        Every number you have, coloured by how reliably you recall it. A peg is only as strong as
        its weakest slot. Pick one to rewrite it.
      </p>

      <ul className="strength-key">
        {(Object.keys(STRENGTH_LABELS) as PegStrength[]).map((strength) => (
          <li key={strength}>
            <span
              className="strength-swatch"
              style={{ backgroundColor: STRENGTH_COLOURS[strength] }}
              aria-hidden="true"
            />
            {STRENGTH_LABELS[strength]}
          </li>
        ))}
      </ul>

      <div className="progress-grid" role="group" aria-label="Peg strength">
        {PEG_KEYS.map((key) => {
          const strength = strengths[key] ?? 'untried'
          return (
            <button
              type="button"
              key={key}
              className="progress-cell"
              style={{ backgroundColor: STRENGTH_COLOURS[strength] }}
              aria-label={`${key}, ${STRENGTH_LABELS[strength]}`}
              onClick={() => onOpenPeg(key)}
            >
              <span aria-hidden="true">{key}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
