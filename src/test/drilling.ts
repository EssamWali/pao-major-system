import { fireEvent, screen, within } from '@testing-library/react'
import type { User } from './authoring'
import { SLOTS, SLOT_LABELS, type Slot } from '../core/pegs'

export async function goTo(user: User, screenName: RegExp) {
  await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: screenName }))
}

/** The number the Drill is currently asking about. */
export function promptedNumber(): string {
  return screen.getByRole('heading', { level: 3 }).textContent!.trim()
}

export async function answer(user: User, values: Partial<Record<Slot, string>>) {
  for (const slot of SLOTS) {
    const value = values[slot]
    if (value === undefined) continue
    await user.type(screen.getByLabelText(SLOT_LABELS[slot]), value)
  }
}

/** Answer the prompted peg exactly as `writeDrillablePegs` authored it. */
export async function answerFromMemory(user: User, wrong: Slot[] = []) {
  const key = promptedNumber()
  await answer(user, {
    person: wrong.includes('person') ? 'nothing at all' : `person ${key}`,
    action: wrong.includes('action') ? 'nothing at all' : `action ${key}`,
    object: wrong.includes('object') ? 'nothing at all' : `object ${key}`,
  })
  return key
}

export async function reveal(user: User) {
  await user.click(screen.getByRole('button', { name: /reveal/i }))
}

export async function next(user: User) {
  await user.click(screen.getByRole('button', { name: /next/i }))
}

export type PersistedAttempt = { pegKey: string; slot: Slot; correct: boolean; at: string }

/** Whatever the app has persisted, read without naming its storage layout. */
export function persistedDocument(): {
  pegs: Record<string, Record<Slot, string>>
  attempts: PersistedAttempt[]
  settings: { showPhoneticHints: boolean }
  schemaVersion: number
} {
  const key = Object.keys(localStorage)[0]
  return JSON.parse(localStorage.getItem(key)!)
}

/** Fill the three answers in one change event each, for walkthroughs that run
 *  many drills and are not themselves about typing. */
export function answerQuickly(values: Record<Slot, string>) {
  for (const slot of SLOTS) {
    fireEvent.change(screen.getByLabelText(SLOT_LABELS[slot]), { target: { value: values[slot] } })
  }
}

export function answerPromptedQuickly() {
  const key = promptedNumber()
  answerQuickly({ person: `person ${key}`, action: `action ${key}`, object: `object ${key}` })
  return key
}
