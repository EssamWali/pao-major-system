import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../App'
import { writeDrillablePegs, writeSlot } from '../test/authoring'
import {
  answer,
  answerFromMemory,
  answerPromptedQuickly,
  goTo,
  next,
  persistedDocument,
  promptedNumber,
  reveal,
} from '../test/drilling'

const FIVE_PEGS = ['01', '02', '03', '04', '05']

async function startDrilling(user: ReturnType<typeof userEvent.setup>, keys = FIVE_PEGS) {
  render(<App />)
  writeDrillablePegs(keys)
  await goTo(user, /drill/i)
}

describe('the drill loop', () => {
  it('prompts with a number from the Drillable pegs and offers the three slots', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    expect(FIVE_PEGS).toContain(promptedNumber())
    expect(screen.getByLabelText('Person')).toBeInTheDocument()
    expect(screen.getByLabelText('Action')).toBeInTheDocument()
    expect(screen.getByLabelText('Object')).toBeInTheDocument()
  })

  it('never prompts with a peg that is not Drillable', async () => {
    const user = userEvent.setup()
    render(<App />)
    writeDrillablePegs(FIVE_PEGS)
    writeSlot('42', 'person', 'Rain Man')
    await goTo(user, /drill/i)

    for (let round = 0; round < 15; round += 1) {
      expect(FIVE_PEGS).toContain(promptedNumber())
      answerPromptedQuickly()
      await reveal(user)
      await next(user)
    }
  })

  it('reveals nothing about the stored peg until the user reveals it', async () => {
    const user = userEvent.setup()
    await startDrilling(user)
    const key = promptedNumber()

    expect(screen.queryByText(`person ${key}`)).not.toBeInTheDocument()
    expect(screen.queryByText(`action ${key}`)).not.toBeInTheDocument()
    expect(screen.queryByText(`object ${key}`)).not.toBeInTheDocument()

    await answerFromMemory(user)
    expect(screen.queryByText(`object ${key}`)).not.toBeInTheDocument()
  })

  it('reveals all three slots at once, beside the answers the user gave', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    const key = promptedNumber()
    await answer(user, { person: `person ${key}`, action: 'wrong guess', object: `object ${key}` })
    await reveal(user)

    const person = screen.getByRole('group', { name: 'Person' })
    const action = screen.getByRole('group', { name: 'Action' })
    const object = screen.getByRole('group', { name: 'Object' })

    expect(within(person).getByLabelText(/edit person/i)).toHaveValue(`person ${key}`)
    expect(within(object).getByLabelText(/edit object/i)).toHaveValue(`object ${key}`)
    // The stored word and what the user actually said, side by side.
    expect(within(action).getByLabelText(/edit action/i)).toHaveValue(`action ${key}`)
    expect(action).toHaveTextContent('wrong guess')
  })

  it('pre-grades each slot by normalized comparison', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    const key = promptedNumber()
    await answer(user, {
      person: `  PERSON.  ${key} `,
      action: 'not this',
      object: `object ${key}`,
    })
    await reveal(user)

    expect(screen.getByRole('checkbox', { name: /person correct/i })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: /action correct/i })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: /object correct/i })).toBeChecked()
  })

  it('lets the user override a grade in either direction', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    const key = promptedNumber()
    await answer(user, { person: `person ${key}`, action: 'close enough', object: 'no idea' })
    await reveal(user)

    await user.click(screen.getByRole('checkbox', { name: /person correct/i }))
    await user.click(screen.getByRole('checkbox', { name: /action correct/i }))

    expect(screen.getByRole('checkbox', { name: /person correct/i })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: /action correct/i })).toBeChecked()

    await next(user)

    const attempts = persistedDocument().attempts.filter((a) => a.pegKey === key)
    expect(attempts).toHaveLength(3)
    expect(attempts.find((a) => a.slot === 'person')!.correct).toBe(false)
    expect(attempts.find((a) => a.slot === 'action')!.correct).toBe(true)
    expect(attempts.find((a) => a.slot === 'object')!.correct).toBe(false)
  })

  it('records one attempt per slot, with peg, slot, correctness and time', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    const key = await answerFromMemory(user, ['object'])
    await reveal(user)
    await next(user)

    const attempts = persistedDocument().attempts
    expect(attempts).toHaveLength(3)
    expect(attempts.map((a) => a.slot).sort()).toEqual(['action', 'object', 'person'])
    for (const attempt of attempts) {
      expect(attempt.pegKey).toBe(key)
      expect(Date.parse(attempt.at)).not.toBeNaN()
    }
    expect(attempts.find((a) => a.slot === 'object')!.correct).toBe(false)
    expect(attempts.find((a) => a.slot === 'person')!.correct).toBe(true)
  })

  it('keeps attempts across a reload', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    await answerFromMemory(user)
    await reveal(user)
    await next(user)

    document.body.innerHTML = ''
    render(<App />)

    expect(persistedDocument().attempts).toHaveLength(3)
  })

  it('never prompts with the same peg twice in a row', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    let previous = promptedNumber()
    for (let round = 0; round < 20; round += 1) {
      answerPromptedQuickly()
      await reveal(user)
      await next(user)

      const current = promptedNumber()
      expect(current).not.toBe(previous)
      previous = current
    }
  })

  it('clears the answers ready for the next peg', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    await answerFromMemory(user)
    await reveal(user)
    await next(user)

    expect(screen.getByLabelText('Person')).toHaveValue('')
    expect(screen.getByLabelText('Action')).toHaveValue('')
    expect(screen.getByLabelText('Object')).toHaveValue('')
  })

  it('shows no phonetic hint and no hint toggle anywhere in the Drill', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    expect(screen.queryByRole('checkbox', { name: /phonetic hints/i })).not.toBeInTheDocument()

    await answerFromMemory(user)
    await reveal(user)

    expect(screen.queryByRole('checkbox', { name: /phonetic hints/i })).not.toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/hard c|soft c|ch\/j\/sh/)
  })
})
