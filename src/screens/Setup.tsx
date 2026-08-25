import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  PEG_KEYS,
  SLOTS,
  SLOT_LABELS,
  countDrillablePegs,
  pegAt,
  type PegBook,
  type PegKey,
  type Slot,
} from '../core/pegs'

type SetupProps = {
  pegs: PegBook
  onWriteSlot: (key: PegKey, slot: Slot, value: string) => void
}

export function Setup({ pegs, onWriteSlot }: SetupProps) {
  const complete = countDrillablePegs(pegs)

  function focusPeg(key: PegKey) {
    const input = document.querySelector<HTMLInputElement>(
      `input[data-peg="${key}"][data-slot="person"]`,
    )
    input?.scrollIntoView?.({ block: 'center' })
    input?.focus()
  }

  return (
    <section className="setup" aria-labelledby="setup-heading">
      <h2 id="setup-heading">Setup</h2>
      <p className="setup-explanation">
        A PAO System gives every number from 00 to 99 its own person, action and object. Once you
        know them, any long number becomes a short film: 42 17 08 is the person for 42 doing the
        action for 17 to the object for 08. Write yours below — one number at a time, in your own
        words.
      </p>

      <div className="setup-toolbar">
        <p className="peg-count" role="status">
          {complete} of {PEG_KEYS.length} pegs complete
        </p>
        <JumpToPeg onJump={focusPeg} />
      </div>

      <table className="peg-table" aria-label="Your PAO System">
        <thead>
          <tr>
            <th scope="col">Number</th>
            {SLOTS.map((slot) => (
              <th scope="col" key={slot}>
                {SLOT_LABELS[slot]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PEG_KEYS.map((key) => (
            <PegRow key={key} pegKey={key} pegs={pegs} onWriteSlot={onWriteSlot} />
          ))}
        </tbody>
      </table>
    </section>
  )
}

function JumpToPeg({ onJump }: { onJump: (key: PegKey) => void }) {
  const [wanted, setWanted] = useState('')

  function jump(event: FormEvent) {
    event.preventDefault()
    const key = normalizePegKey(wanted)
    if (key) onJump(key)
  }

  return (
    <form className="jump-to-peg" onSubmit={jump}>
      <label htmlFor="jump-to-peg-input">Jump to number</label>
      <input
        id="jump-to-peg-input"
        type="text"
        inputMode="numeric"
        maxLength={2}
        value={wanted}
        onChange={(event) => setWanted(event.target.value)}
      />
      <button type="submit">Jump</button>
    </form>
  )
}

function normalizePegKey(wanted: string): PegKey | null {
  const digits = wanted.trim()
  if (!/^\d{1,2}$/.test(digits)) return null
  const key = digits.padStart(2, '0')
  return PEG_KEYS.includes(key) ? key : null
}

type PegRowProps = {
  pegKey: PegKey
  pegs: PegBook
  onWriteSlot: (key: PegKey, slot: Slot, value: string) => void
}

function PegRow({ pegKey, pegs, onWriteSlot }: PegRowProps) {
  const peg = pegAt(pegs, pegKey)

  return (
    <tr>
      <th scope="row" className="peg-number">
        {pegKey}
      </th>
      {SLOTS.map((slot) => (
        <td key={slot}>
          <SlotInput
            pegKey={pegKey}
            slot={slot}
            value={peg[slot]}
            onWrite={(value) => onWriteSlot(pegKey, slot, value)}
          />
        </td>
      ))}
    </tr>
  )
}

type SlotInputProps = {
  pegKey: PegKey
  slot: Slot
  value: string
  onWrite: (value: string) => void
}

/** Holds a draft while the user types and commits it when they leave the field,
 *  so writing a peg never needs an explicit save. */
function SlotInput({ pegKey, slot, value, onWrite }: SlotInputProps) {
  const [draft, setDraft] = useState(value)
  const committed = useRef(value)

  useEffect(() => {
    if (value !== committed.current) {
      committed.current = value
      setDraft(value)
    }
  }, [value])

  function commit() {
    const written = draft.trim()
    if (written === committed.current) return
    committed.current = written
    setDraft(written)
    onWrite(written)
  }

  return (
    <input
      type="text"
      data-peg={pegKey}
      data-slot={slot}
      aria-label={`${SLOT_LABELS[slot]} for ${pegKey}`}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
    />
  )
}
