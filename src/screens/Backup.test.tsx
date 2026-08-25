import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../App'
import { writeDrillablePegs, writeSlot } from '../test/authoring'
import { answerQuickly, goTo, next, promptedNumber, reveal } from '../test/drilling'

const FIVE_PEGS = ['01', '02', '03', '04', '05']

type User = ReturnType<typeof userEvent.setup>

/** The file the export link would hand the user. */
function exportedText(): string {
  const link = screen.getByRole('link', { name: /export/i })
  const href = link.getAttribute('href')!
  return decodeURIComponent(href.replace(/^data:[^,]*,/, ''))
}

function exported(): Record<string, any> {
  return JSON.parse(exportedText())
}

async function importFile(user: User, contents: string, name = 'pao-system.json') {
  const file = new File([contents], name, { type: 'application/json' })
  await user.upload(screen.getByLabelText(/import/i), file)
}

async function drillOnce(user: User) {
  await goTo(user, /drill/i)
  const key = promptedNumber()
  answerQuickly({ person: `person ${key}`, action: 'no idea', object: `object ${key}` })
  await reveal(user)
  await next(user)
  return key
}

describe('exporting a PAO System', () => {
  it('offers the whole document as one JSON file in one action', async () => {
    const user = userEvent.setup()
    render(<App />)
    writeDrillablePegs(['42'])
    await user.click(screen.getByRole('checkbox', { name: /phonetic hints/i }))

    const link = screen.getByRole('link', { name: /export/i })
    expect(link.getAttribute('download')).toMatch(/\.json$/)

    const document = exported()
    expect(document.schemaVersion).toEqual(expect.any(Number))
    expect(document.pegs['42']).toEqual({
      person: 'person 42',
      action: 'action 42',
      object: 'object 42',
    })
    expect(document.attempts).toEqual([])
    expect(document.settings).toEqual({ showPhoneticHints: false })
  })

  it('includes the attempt history', async () => {
    const user = userEvent.setup()
    render(<App />)
    writeDrillablePegs(FIVE_PEGS)
    const key = await drillOnce(user)

    await goTo(user, /setup/i)
    const document = exported()

    expect(document.attempts).toHaveLength(3)
    expect(document.attempts.every((a: { pegKey: string }) => a.pegKey === key)).toBe(true)
  })
})

describe('importing a PAO System', () => {
  it('asks first, naming how many pegs are on each side', async () => {
    const user = userEvent.setup()
    render(<App />)
    writeDrillablePegs(FIVE_PEGS)
    const backup = exportedText()

    writeSlot('42', 'person', 'Rain Man')
    writeSlot('77', 'person', 'a kite')
    await importFile(user, backup)

    const confirmation = await screen.findByRole('alertdialog', { name: /replace/i })
    // Setup counts complete pegs; a half-written peg is still work that an
    // import would destroy. The one dialog that must be answerable correctly
    // says both, so neither reading of "how many pegs" can mislead.
    expect(confirmation).toHaveTextContent(/you have 7 pegs, 5 of them complete/i)
    expect(confirmation).toHaveTextContent(/pao-system\.json has 5 pegs, 5 of them complete/i)
  })

  it('leaves everything untouched when the user declines', async () => {
    const user = userEvent.setup()
    render(<App />)
    writeDrillablePegs(FIVE_PEGS)
    const backup = exportedText()

    writeSlot('42', 'person', 'Rain Man')
    await importFile(user, backup)
    const confirmation = await screen.findByRole('alertdialog')
    await user.click(within(confirmation).getByRole('button', { name: /cancel/i }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Person for 42')).toHaveValue('Rain Man')
    expect(exported().pegs['42']).toEqual({ person: 'Rain Man', action: '', object: '' })
  })

  it('restores pegs, history and settings exactly when confirmed', async () => {
    const user = userEvent.setup()
    render(<App />)
    writeDrillablePegs(FIVE_PEGS)
    await drillOnce(user)
    await goTo(user, /setup/i)
    await user.click(screen.getByRole('checkbox', { name: /phonetic hints/i }))
    const backup = exportedText()

    // Drift away from the backup, then restore it.
    writeSlot('42', 'person', 'Rain Man')
    writeSlot('01', 'person', 'someone else entirely')
    await user.click(screen.getByRole('checkbox', { name: /phonetic hints/i }))

    await importFile(user, backup)
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: /replace/i }),
    )

    expect(exported()).toEqual(JSON.parse(backup))
    expect(screen.getByLabelText('Person for 01')).toHaveValue('person 01')
    expect(screen.getByLabelText('Person for 42')).toHaveValue('')
    expect(screen.getByRole('checkbox', { name: /phonetic hints/i })).not.toBeChecked()
  })

  it('restores the strengths the Progress grid shows', async () => {
    const user = userEvent.setup()
    render(<App />)
    writeDrillablePegs(FIVE_PEGS)
    const drilled = await drillOnce(user)

    await goTo(user, /progress/i)
    const grid = () => screen.getByRole('group', { name: /peg strength/i })
    const before = within(grid())
      .getByRole('button', { name: new RegExp(`^${drilled}\\b`) })
      .getAttribute('aria-label')
    expect(before).toMatch(/weak/i)

    await goTo(user, /setup/i)
    const backup = exportedText()
    localStorage.clear()
    document.body.innerHTML = ''
    render(<App />)

    await importFile(user, backup)
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: /replace/i }),
    )
    await goTo(user, /progress/i)

    expect(
      within(grid())
        .getByRole('button', { name: new RegExp(`^${drilled}\\b`) })
        .getAttribute('aria-label'),
    ).toBe(before)
  })

  it('rejects a file that is not JSON, without touching what is there', async () => {
    const user = userEvent.setup()
    render(<App />)
    writeDrillablePegs(['42'])

    await importFile(user, 'this is my shopping list, not a PAO System', 'notes.txt')

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not be read/i)
    expect(screen.getByLabelText('Person for 42')).toHaveValue('person 42')
  })

  it('rejects a file written under another schema version rather than half-applying it', async () => {
    const user = userEvent.setup()
    render(<App />)
    writeDrillablePegs(['42'])

    const fromTheFuture = JSON.stringify({
      schemaVersion: 9999,
      pegs: { '07': { person: 'Sherlock', action: 'deducing', object: 'a pipe' } },
      attempts: [],
      settings: { showPhoneticHints: true },
    })
    await importFile(user, fromTheFuture)

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(await screen.findByRole('alert')).toHaveTextContent(/version/i)
    expect(screen.getByLabelText('Person for 42')).toHaveValue('person 42')
    expect(screen.getByLabelText('Person for 07')).toHaveValue('')
  })
})
