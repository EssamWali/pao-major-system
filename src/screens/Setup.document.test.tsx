import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../App'

/** Read back whatever the app persisted, without naming its storage layout. */
function persistedDocument(): Record<string, unknown> {
  const documents = Object.keys(localStorage)
    .map((key) => localStorage.getItem(key))
    .filter((text): text is string => text !== null)
    .map((text) => {
      try {
        return JSON.parse(text) as unknown
      } catch {
        return null
      }
    })
    .filter((value): value is Record<string, unknown> => typeof value === 'object' && value !== null)

  expect(documents).toHaveLength(1)
  return documents[0]
}

function rewritePersisted(change: (document: Record<string, unknown>) => Record<string, unknown>) {
  const key = Object.keys(localStorage)[0]
  localStorage.setItem(key, JSON.stringify(change(persistedDocument())))
}

describe('the persisted document', () => {
  it('holds pegs, attempt history, settings and a schema version', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Person for 42'), 'Rain Man')
    await user.tab()

    const document = persistedDocument()
    expect(document).toHaveProperty('pegs')
    expect(document).toHaveProperty('attempts')
    expect(document).toHaveProperty('settings')
    expect(document.schemaVersion).toEqual(expect.any(Number))
    expect(document.pegs).toMatchObject({ '42': { person: 'Rain Man' } })
    expect(document.attempts).toEqual([])
  })

  it('refuses to read or overwrite a document written under another schema version', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText('Person for 42'), 'Rain Man')
    await user.tab()

    const fromTheFuture = { schemaVersion: 9999, pegs: { '42': { person: 'Someone else' } } }
    rewritePersisted(() => fromTheFuture)

    document.body.innerHTML = ''
    render(<App />)

    expect(screen.getByText(/not recognised/i)).toBeInTheDocument()
    expect(screen.queryByLabelText('Person for 42')).not.toBeInTheDocument()
    expect(persistedDocument()).toEqual(fromTheFuture)
  })
})
