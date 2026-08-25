import { describe, expect, it } from 'vitest'
import { SCHEMA_VERSION, emptyDocument, parseDocument, serializeDocument } from './document'

describe('reading a persisted document', () => {
  it('round-trips a document written by this version', () => {
    const written = {
      ...emptyDocument(),
      pegs: { '07': { person: 'Sherlock Holmes', action: 'deducing', object: 'a pipe' } },
      attempts: [{ pegKey: '07', slot: 'person' as const, correct: true, at: '2026-01-01T00:00:00.000Z' }],
      settings: { showPhoneticHints: false },
    }

    const parsed = parseDocument(serializeDocument(written))

    expect(parsed).toEqual({ ok: true, document: written })
  })

  it.each([
    ['not json at all', 'this is not json', 'not-json'],
    ['a JSON array', '[]', 'not-a-pao-system'],
    ['a JSON string', '"hello"', 'not-a-pao-system'],
    ['an object with no schema version', '{"pegs":{}}', 'not-a-pao-system'],
    ['pegs that are not pegs', `{"schemaVersion":${SCHEMA_VERSION},"pegs":{"07":42}}`, 'not-a-pao-system'],
    [
      'an attempt missing its slot',
      `{"schemaVersion":${SCHEMA_VERSION},"attempts":[{"pegKey":"07","correct":true,"at":"x"}]}`,
      'not-a-pao-system',
    ],
  ])('rejects %s', (_name, text, reason) => {
    expect(parseDocument(text)).toMatchObject({ ok: false, reason })
  })

  it.each([0, 2, 9999, '1', null])('rejects schema version %s rather than misreading it', (version) => {
    const text = JSON.stringify({ schemaVersion: version, pegs: { '07': { person: 'Sherlock' } } })

    expect(parseDocument(text)).toMatchObject({ ok: false, reason: 'unknown-schema-version' })
  })

  it('drops peg entries whose every slot is empty', () => {
    const text = JSON.stringify({ schemaVersion: SCHEMA_VERSION, pegs: { '07': { person: '', action: '', object: '' } } })

    expect(parseDocument(text)).toMatchObject({ ok: true, document: { pegs: {} } })
  })
})
