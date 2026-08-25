import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { exportedText, renderApp, writeSlot } from '../test/app'

/**
 * The one place a test reaches into the browser store.
 *
 * Everything else reads what the app kept through the file it exports, but a
 * PAO System saved by *another version* of the app cannot be produced from
 * inside this one: no sequence of clicks writes a document this version would
 * refuse to read. So this plants one — built from the export format, which is
 * public, and written back over whatever the app itself saved rather than to a
 * key this test names.
 */
function plantSavedDocument(document: unknown) {
  const key = Object.keys(localStorage)[0]
  expect(key).toBeDefined()
  localStorage.setItem(key, JSON.stringify(document))
}

describe('a saved PAO System this version cannot read', () => {
  it('is neither read nor written over', () => {
    renderApp()
    writeSlot('42', 'person', 'Rain Man')

    const fromTheFuture = { ...JSON.parse(exportedText()), schemaVersion: 9999 }
    fromTheFuture.pegs['42'] = { person: 'Someone else', action: '', object: '' }
    plantSavedDocument(fromTheFuture)

    document.body.innerHTML = ''
    renderApp()

    expect(screen.getByText(/not recognised/i)).toBeInTheDocument()
    expect(screen.getByText(/9999/)).toBeInTheDocument()
    // No table to type into, and nothing written back over what is there.
    expect(screen.queryByLabelText('Person for 42')).not.toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(Object.keys(localStorage)[0])!)).toEqual(fromTheFuture)
  })

  it('is not read even when it is not a PAO System at all', () => {
    renderApp()
    writeSlot('42', 'person', 'Rain Man')
    plantSavedDocument('a shopping list')

    document.body.innerHTML = ''
    renderApp()

    expect(screen.getByText(/not recognised/i)).toBeInTheDocument()
    expect(screen.queryByLabelText('Person for 42')).not.toBeInTheDocument()
  })
})
