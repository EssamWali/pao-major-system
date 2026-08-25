import { fireEvent, render, screen, within } from '@testing-library/react'
import type userEvent from '@testing-library/user-event'
import { App } from '../App'
import { SLOTS, SLOT_LABELS, type Slot } from '../core/pegs'

export type User = ReturnType<typeof userEvent.setup>

/**
 * One small vocabulary for driving the app the way a user does, through the
 * DOM. Nothing here reaches into component state, and nothing reads the
 * browser store: what the app has kept is read back through the file it
 * exports, which is the user's own window onto their document.
 */
export function renderApp() {
  return render(<App />)
}

/** As close as jsdom gets to closing the tab and coming back tomorrow. */
export function reload() {
  document.body.innerHTML = ''
  return renderApp()
}

export function goTo(user: User, screenName: RegExp) {
  return user.click(
    within(screen.getByRole('navigation')).getByRole('button', { name: screenName }),
  )
}

// --- Setup -----------------------------------------------------------------

export function pegRow(key: string): HTMLElement {
  const table = screen.getByRole('table', { name: /pao system/i })
  return within(table).getByRole('rowheader', { name: key }).closest('tr') as HTMLElement
}

/**
 * Writes a slot in one change event rather than a keystroke at a time.
 * `user-event`'s per-keystroke visibility checks over a hundred-row table cost
 * far more than most of the behaviour under test; that typing into a slot and
 * leaving the field saves it is asserted directly, with real key and focus
 * events, in the Setup persistence tests.
 */
export function writeSlot(key: string, slot: Slot, value: string) {
  const field = screen.getByLabelText(`${SLOT_LABELS[slot]} for ${key}`)
  fireEvent.change(field, { target: { value } })
  fireEvent.blur(field)
}

export function writePeg(key: string, person: string, action: string, object: string) {
  const values: Record<Slot, string> = { person, action, object }
  for (const slot of SLOTS) writeSlot(key, slot, values[slot])
}

/** Pegs named after their number, so the expected answer to a drill prompt is
 *  obvious from the number on screen. */
export function writeDrillablePegs(keys: string[]) {
  for (const key of keys) {
    writePeg(key, `person ${key}`, `action ${key}`, `object ${key}`)
  }
}

// --- Drill -----------------------------------------------------------------

/** The number the Drill is currently asking about. */
export function promptedNumber(): string {
  return screen.getByRole('heading', { level: 3 }).textContent!.trim()
}

export async function answer(user: User, values: Partial<Record<Slot, string>>) {
  for (const slot of SLOTS) {
    const value = values[slot]
    if (value !== undefined) await user.type(screen.getByLabelText(SLOT_LABELS[slot]), value)
  }
}

export function answerQuickly(values: Record<Slot, string>) {
  for (const slot of SLOTS) {
    fireEvent.change(screen.getByLabelText(SLOT_LABELS[slot]), { target: { value: values[slot] } })
  }
}

/** Answer the prompted peg as `writeDrillablePegs` authored it, missing the
 *  slots named in `wrong`. */
export function answerPrompted(wrong: Slot[] = []) {
  const key = promptedNumber()
  answerQuickly({
    person: wrong.includes('person') ? 'no idea' : `person ${key}`,
    action: wrong.includes('action') ? 'no idea' : `action ${key}`,
    object: wrong.includes('object') ? 'no idea' : `object ${key}`,
  })
  return key
}

export function reveal(user: User) {
  return user.click(screen.getByRole('button', { name: /reveal/i }))
}

export function next(user: User) {
  return user.click(screen.getByRole('button', { name: /next/i }))
}

export function endTraining(user: User) {
  return user.click(screen.getByRole('button', { name: /end training/i }))
}

export function startNewTrainingSession(user: User) {
  return user.click(screen.getByRole('button', { name: /new training session/i }))
}

/** One whole drill: answer, reveal, move on. */
export async function drillPrompted(user: User, wrong: Slot[] = []) {
  const key = answerPrompted(wrong)
  await reveal(user)
  await next(user)
  return key
}

// --- Reading back what the app kept ----------------------------------------

export type ExportedAttempt = { pegKey: string; slot: Slot; correct: boolean; at: string }

export type ExportedDocument = {
  schemaVersion: number
  pegs: Record<string, Record<Slot, string>>
  attempts: ExportedAttempt[]
  settings: { showPhoneticHints: boolean }
}

/** The file the export link would hand the user, right now. */
export function exportedText(): string {
  const href = screen.getByRole('link', { name: /export/i }).getAttribute('href')!
  return decodeURIComponent(href.replace(/^data:[^,]*,/, ''))
}

export function exportedDocument(): ExportedDocument {
  return JSON.parse(exportedText())
}

export function attemptsFor(pegKey: string): ExportedAttempt[] {
  return exportedDocument().attempts.filter((attempt) => attempt.pegKey === pegKey)
}
