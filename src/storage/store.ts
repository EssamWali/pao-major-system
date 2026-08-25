import { emptyDocument, parseDocument, serializeDocument, type PaoDocument, type ParseFailure } from '../core/document'

/** Browser localStorage is the only store. There is no server of any kind. */
const STORAGE_KEY = 'pao-major-system'

export type StoredDocument =
  | { status: 'empty' | 'loaded'; document: PaoDocument }
  | { status: 'unreadable'; failure: ParseFailure }

/**
 * Reads whatever this browser holds. An unreadable document is reported as such
 * rather than replaced with an empty one: the app must never quietly write over
 * a PAO System it failed to understand.
 */
export function loadDocument(): StoredDocument {
  const text = readRaw()
  if (text === null) return { status: 'empty', document: emptyDocument() }

  const parsed = parseDocument(text)
  if (!parsed.ok) {
    const { ok: _ok, ...failure } = parsed
    return { status: 'unreadable', failure: failure as ParseFailure }
  }
  return { status: 'loaded', document: parsed.document }
}

export function saveDocument(document: PaoDocument): void {
  try {
    localStorage.setItem(STORAGE_KEY, serializeDocument(document))
  } catch {
    // A full or unavailable localStorage must not take the app down mid-keystroke.
  }
}

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}
