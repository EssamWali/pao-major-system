import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../App'
import { writeDrillablePegs } from '../test/authoring'
import {
  answerPromptedQuickly,
  goTo,
  next,
  persistedDocument,
  promptedNumber,
  reveal,
} from '../test/drilling'

const SIX_PEGS = ['01', '02', '03', '04', '05', '06']

function editRevealed(slot: 'Person' | 'Action' | 'Object', value: string) {
  const field = screen.getByLabelText(new RegExp(`edit ${slot}`, 'i'))
  fireEvent.change(field, { target: { value } })
  fireEvent.blur(field)
}

async function revealOnce(user: ReturnType<typeof userEvent.setup>) {
  render(<App />)
  writeDrillablePegs(SIX_PEGS)
  await goTo(user, /drill/i)
  const key = answerPromptedQuickly()
  await reveal(user)
  return key
}

describe('editing a peg from the reveal', () => {
  it('rewrites a slot without leaving the Drill, and shows it on Setup', async () => {
    const user = userEvent.setup()
    const key = await revealOnce(user)

    editRevealed('Object', 'a brass telescope')

    expect(screen.getByRole('heading', { name: /drill/i })).toBeInTheDocument()

    await goTo(user, /setup/i)
    expect(screen.getByLabelText(`Object for ${key}`)).toHaveValue('a brass telescope')
  })

  it('can rewrite any of the three slots', async () => {
    const user = userEvent.setup()
    const key = await revealOnce(user)

    editRevealed('Person', 'a new person')
    editRevealed('Action', 'a new action')
    editRevealed('Object', 'a new object')

    await goTo(user, /setup/i)
    expect(screen.getByLabelText(`Person for ${key}`)).toHaveValue('a new person')
    expect(screen.getByLabelText(`Action for ${key}`)).toHaveValue('a new action')
    expect(screen.getByLabelText(`Object for ${key}`)).toHaveValue('a new object')
  })

  it('keeps the edit across a reload', async () => {
    const user = userEvent.setup()
    const key = await revealOnce(user)

    editRevealed('Object', 'a brass telescope')

    document.body.innerHTML = ''
    render(<App />)

    expect(screen.getByLabelText(`Object for ${key}`)).toHaveValue('a brass telescope')
  })

  it('carries on drilling afterwards, in the same session', async () => {
    const user = userEvent.setup()
    const key = await revealOnce(user)

    editRevealed('Object', 'a brass telescope')
    await next(user)

    expect(promptedNumber()).not.toBe(key)
    expect(screen.getByLabelText('Person')).toHaveValue('')
    expect(screen.queryByText(/complete 5 pegs/i)).not.toBeInTheDocument()
  })

  it('leaves the peg’s attempts alone', async () => {
    const user = userEvent.setup()
    const key = await revealOnce(user)

    const before = persistedDocument().attempts.filter((a) => a.pegKey === key)
    expect(before).toHaveLength(3)

    editRevealed('Object', 'a brass telescope')

    expect(persistedDocument().attempts.filter((a) => a.pegKey === key)).toEqual(before)
  })

  it('stops serving a peg whose slot was emptied', async () => {
    const user = userEvent.setup()
    const key = await revealOnce(user)

    editRevealed('Object', '')
    await next(user)

    for (let drill = 0; drill < 15; drill += 1) {
      expect(promptedNumber()).not.toBe(key)
      answerPromptedQuickly()
      await reveal(user)
      await next(user)
    }
  })
})
