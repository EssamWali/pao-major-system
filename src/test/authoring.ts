import { fireEvent, screen } from '@testing-library/react'
import type userEvent from '@testing-library/user-event'
import { SLOT_LABELS, SLOTS, type Slot } from '../core/pegs'

export type User = ReturnType<typeof userEvent.setup>

/**
 * Authoring helpers for tests that need a system to exist before the behaviour
 * they are actually about. They still drive the app only through the DOM, but
 * write a slot in one change event rather than a keystroke at a time -
 * `user-event`'s per-keystroke visibility checks over a hundred-row table cost
 * far more than the behaviour under test.
 *
 * That typing into a slot and leaving the field saves it is asserted directly,
 * with real key and focus events, in the Setup persistence tests.
 */
export function writeSlot(key: string, slot: Slot, value: string) {
  const field = screen.getByLabelText(`${SLOT_LABELS[slot]} for ${key}`)
  fireEvent.change(field, { target: { value } })
  fireEvent.blur(field)
}

export function writePeg(key: string, person: string, action: string, object: string) {
  const values: Record<Slot, string> = { person, action, object }
  for (const slot of SLOTS) {
    writeSlot(key, slot, values[slot])
  }
}

/** Pegs named after their number, so the expected answer to a drill prompt is
 *  obvious from the number on screen. */
export function writeDrillablePegs(keys: string[]) {
  for (const key of keys) {
    writePeg(key, `person ${key}`, `action ${key}`, `object ${key}`)
  }
}
