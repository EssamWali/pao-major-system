import { memo, useEffect, useMemo, useState, type FormEvent } from 'react'
import { CommittingInput } from '../components/CommittingInput'
import { findDuplicates, type SlotDuplicate } from '../core/duplicates'
import { phoneticHint } from '../core/phonetics'
import {
  PEG_KEYS,
  SLOTS,
  SLOT_LABELS,
  countDrillablePegs,
  pegAt,
  type Peg,
  type PaoSystem,
  type PegKey,
  type Slot,
} from '../core/pegs'

type SetupProps = {
  pegs: PaoSystem
  showPhoneticHints: boolean
  onWriteSlot: (key: PegKey, slot: Slot, value: string) => void
  onToggleHints: (showPhoneticHints: boolean) => void
  pegToOpen?: PegKey | null
  onPegOpened?: () => void
}

/** A peg is reached by its person, which is the first thing a rewrite needs. */
function focusPeg(key: PegKey) {
  const input = document.querySelector<HTMLInputElement>(
    `input[aria-label="${SLOT_LABELS.person} for ${key}"]`,
  )
  input?.scrollIntoView?.({ block: 'center' })
  input?.focus()
}

export function Setup({
  pegs,
  showPhoneticHints,
  onWriteSlot,
  onToggleHints,
  pegToOpen = null,
  onPegOpened,
}: SetupProps) {
  const complete = countDrillablePegs(pegs)
  const duplicates = useMemo(() => findDuplicates(pegs), [pegs])

  // Arriving from the Progress grid lands on the peg itself, ready to rewrite.
  useEffect(() => {
    if (pegToOpen === null) return
    focusPeg(pegToOpen)
    onPegOpened?.()
  }, [pegToOpen, onPegOpened])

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
        <label className="hint-toggle">
          <input
            type="checkbox"
            checked={showPhoneticHints}
            onChange={(event) => onToggleHints(event.target.checked)}
          />
          Phonetic hints
        </label>
        <JumpToPeg onJump={focusPeg} />
      </div>

      <div className="peg-table-scroll">
        <table className="peg-table" aria-label="Your PAO System">
        <thead>
          <tr>
            <th scope="col">Number</th>
            {showPhoneticHints && <th scope="col">Sounds</th>}
            {SLOTS.map((slot) => (
              <th scope="col" key={slot}>
                {SLOT_LABELS[slot]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PEG_KEYS.map((key) => (
            <PegRow
              key={key}
              pegKey={key}
              peg={pegAt(pegs, key)}
              showPhoneticHints={showPhoneticHints}
              duplicates={duplicates[key]}
              onWriteSlot={onWriteSlot}
            />
          ))}
        </tbody>
        </table>
      </div>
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
  peg: Peg
  showPhoneticHints: boolean
  duplicates: SlotDuplicate[] | undefined
  onWriteSlot: (key: PegKey, slot: Slot, value: string) => void
}

/** One of a hundred rows: memoized so writing a slot re-renders that row alone
 *  rather than the whole table. */
const PegRow = memo(function PegRow({
  pegKey,
  peg,
  showPhoneticHints,
  duplicates,
  onWriteSlot,
}: PegRowProps) {
  return (
    <tr>
      <th scope="row" className="peg-number">
        {pegKey}
      </th>
      {showPhoneticHints && (
        <td className="peg-sounds">
          <PhoneticHint pegKey={pegKey} />
        </td>
      )}
      {SLOTS.map((slot) => (
        <td key={slot}>
          <CommittingInput
            label={`${SLOT_LABELS[slot]} for ${pegKey}`}
            value={peg[slot]}
            onCommit={(value) => onWriteSlot(pegKey, slot, value)}
          />
          <DuplicateWarning duplicate={duplicates?.find((candidate) => candidate.slot === slot)} />
        </td>
      ))}
    </tr>
  )
})

/** Advisory, never blocking. A user may deliberately reuse a word, and the tool
 *  does not get a veto - it only names the other number so they can go and look. */
function DuplicateWarning({ duplicate }: { duplicate: SlotDuplicate | undefined }) {
  if (!duplicate) return null

  return (
    <p className="duplicate-warning" role="status">
      {SLOT_LABELS[duplicate.slot]} also at {formatKeys(duplicate.otherKeys)}
    </p>
  )
}

function formatKeys(keys: PegKey[]): string {
  if (keys.length === 1) return keys[0]
  return `${keys.slice(0, -1).join(', ')} and ${keys[keys.length - 1]}`
}

/** Display-only help so the user need not keep a phonetics chart in another tab.
 *  Never validated against what they type, never stored. See ADR 0001. */
function PhoneticHint({ pegKey }: { pegKey: PegKey }) {
  const sounds = phoneticHint(pegKey)
    .map((group) => group.join('/'))
    .join(' \u00b7 ')

  return <span>{sounds}</span>
}
