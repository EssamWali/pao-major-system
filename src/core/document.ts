import { SLOTS, type PegBook, type PegKey, type Slot } from './pegs'

/**
 * The persisted document. The schema version is present from the first release
 * so a later change of shape can migrate or reject old data rather than misread
 * it.
 */
export const SCHEMA_VERSION = 1

/** One graded response to one slot of one peg. Attempts are per slot, never per
 *  peg: per-slot data cannot be reconstructed from per-peg data later. */
export type Attempt = {
  pegKey: PegKey
  slot: Slot
  correct: boolean
  at: string
}

export type Settings = {
  showPhoneticHints: boolean
}

export type PaoDocument = {
  schemaVersion: number
  pegs: PegBook
  attempts: Attempt[]
  settings: Settings
}

export const DEFAULT_SETTINGS: Settings = { showPhoneticHints: true }

export function emptyDocument(): PaoDocument {
  return {
    schemaVersion: SCHEMA_VERSION,
    pegs: {},
    attempts: [],
    settings: { ...DEFAULT_SETTINGS },
  }
}

export function serializeDocument(document: PaoDocument): string {
  return JSON.stringify(document, null, 2)
}

export type ParseFailure =
  | { reason: 'not-json' }
  | { reason: 'not-a-pao-system' }
  | { reason: 'unknown-schema-version'; schemaVersion: unknown }

export type ParseResult = { ok: true; document: PaoDocument } | ({ ok: false } & ParseFailure)

/**
 * Reads a document written by any version. A document this version does not
 * recognise is rejected outright rather than partially applied — half-read data
 * is worse than none, because the user cannot tell what they have lost.
 */
export function parseDocument(text: string): ParseResult {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, reason: 'not-json' }
  }

  if (!isRecord(raw)) return { ok: false, reason: 'not-a-pao-system' }
  if (!('schemaVersion' in raw)) return { ok: false, reason: 'not-a-pao-system' }
  if (raw.schemaVersion !== SCHEMA_VERSION) {
    return { ok: false, reason: 'unknown-schema-version', schemaVersion: raw.schemaVersion }
  }

  const pegs = readPegs(raw.pegs)
  const attempts = readAttempts(raw.attempts)
  const settings = readSettings(raw.settings)
  if (pegs === null || attempts === null) return { ok: false, reason: 'not-a-pao-system' }

  return {
    ok: true,
    document: { schemaVersion: SCHEMA_VERSION, pegs, attempts, settings },
  }
}

export function countPegsIn(document: PaoDocument): number {
  return Object.keys(document.pegs).length
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readPegs(raw: unknown): PegBook | null {
  if (raw === undefined) return {}
  if (!isRecord(raw)) return null

  const pegs: PegBook = {}
  for (const [key, value] of Object.entries(raw)) {
    if (!isRecord(value)) return null
    const peg = { person: '', action: '', object: '' }
    for (const slot of SLOTS) {
      const slotValue = value[slot]
      if (slotValue !== undefined && typeof slotValue !== 'string') return null
      peg[slot] = (slotValue as string | undefined) ?? ''
    }
    if (SLOTS.some((slot) => peg[slot] !== '')) pegs[key] = peg
  }
  return pegs
}

function readAttempts(raw: unknown): Attempt[] | null {
  if (raw === undefined) return []
  if (!Array.isArray(raw)) return null

  const attempts: Attempt[] = []
  for (const entry of raw) {
    if (!isRecord(entry)) return null
    const { pegKey, slot, correct, at } = entry
    if (typeof pegKey !== 'string') return null
    if (typeof slot !== 'string' || !SLOTS.includes(slot as Slot)) return null
    if (typeof correct !== 'boolean') return null
    if (typeof at !== 'string') return null
    attempts.push({ pegKey, slot: slot as Slot, correct, at })
  }
  return attempts
}

function readSettings(raw: unknown): Settings {
  if (!isRecord(raw)) return { ...DEFAULT_SETTINGS }
  return {
    showPhoneticHints:
      typeof raw.showPhoneticHints === 'boolean'
        ? raw.showPhoneticHints
        : DEFAULT_SETTINGS.showPhoneticHints,
  }
}
