import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../App'
import { writeDrillablePegs, writeSlot } from '../test/authoring'
import { answerPromptedQuickly, goTo, next, promptedNumber, reveal } from '../test/drilling'

const SIX_PEGS = ['01', '02', '03', '04', '05', '06']

type User = ReturnType<typeof userEvent.setup>

async function startDrilling(user: User, keys = SIX_PEGS) {
  render(<App />)
  writeDrillablePegs(keys)
  await goTo(user, /drill/i)
}

async function drillOne(user: User) {
  const key = answerPromptedQuickly()
  await reveal(user)
  await next(user)
  return key
}

describe('a training session across screens', () => {
  it('is still asking the same number after a detour to Setup', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    const asked = promptedNumber()
    await goTo(user, /setup/i)
    await goTo(user, /drill/i)

    expect(promptedNumber()).toBe(asked)
  })

  it('does not hand back the peg just answered after a detour', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    for (let visit = 0; visit < 8; visit += 1) {
      const answered = await drillOne(user)
      await goTo(user, /progress/i)
      await goTo(user, /drill/i)

      expect(promptedNumber()).not.toBe(answered)
    }
  })

  it('does not reopen on a peg answered but never moved on from', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    for (let sitting = 0; sitting < 8; sitting += 1) {
      // End training straight from the reveal, without pressing Next.
      const answered = answerPromptedQuickly()
      await reveal(user)
      await user.click(screen.getByRole('button', { name: /end training/i }))
      await user.click(screen.getByRole('button', { name: /new training session/i }))

      expect(promptedNumber()).not.toBe(answered)
    }
  })

  it('does not open a new training session on the peg just answered', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    for (let sitting = 0; sitting < 8; sitting += 1) {
      const answered = await drillOne(user)
      await user.click(screen.getByRole('button', { name: /end training/i }))
      await user.click(screen.getByRole('button', { name: /new training session/i }))

      expect(promptedNumber()).not.toBe(answered)
    }
  })
})

describe('ending a session that has run out of Drillable pegs', () => {
  it('still offers End Training when an edit re-locks the Drill', async () => {
    const user = userEvent.setup()
    await startDrilling(user, ['01', '02', '03', '04', '05'])

    // Emptying a slot from the reveal drops the system below five Drillable
    // pegs, which re-locks the Drill mid-session.
    answerPromptedQuickly()
    await reveal(user)
    const field = screen.getByLabelText(/edit object/i)
    await user.clear(field)
    await user.tab()

    expect(screen.getByText(/1 to go/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /end training/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /end training/i }))

    expect(screen.getByRole('heading', { name: /training session/i })).toBeInTheDocument()
    expect(screen.getByText(/you drilled 1 peg\./i)).toBeInTheDocument()
  })

  it('does not offer End Training before a session has started', async () => {
    const user = userEvent.setup()
    render(<App />)
    writeSlot('01', 'person', 'Rain Man')
    await goTo(user, /drill/i)

    expect(screen.getByText(/5 to go/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /end training/i })).not.toBeInTheDocument()
  })
})
