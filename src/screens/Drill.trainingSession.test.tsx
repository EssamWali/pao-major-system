import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../App'
import { writeDrillablePegs } from '../test/authoring'
import {
  answerQuickly,
  goTo,
  next,
  persistedDocument,
  promptedNumber,
  reveal,
} from '../test/drilling'
import type { Slot } from '../core/pegs'

const FIVE_PEGS = ['01', '02', '03', '04', '05']

type User = ReturnType<typeof userEvent.setup>

async function startDrilling(user: User) {
  render(<App />)
  writeDrillablePegs(FIVE_PEGS)
  await goTo(user, /drill/i)
}

/** Drill the prompted peg, getting the named slots wrong. */
async function drillOne(user: User, wrong: Slot[] = []) {
  const key = promptedNumber()
  answerQuickly({
    person: wrong.includes('person') ? 'no idea' : `person ${key}`,
    action: wrong.includes('action') ? 'no idea' : `action ${key}`,
    object: wrong.includes('object') ? 'no idea' : `object ${key}`,
  })
  await reveal(user)
  await next(user)
  return key
}

async function endTraining(user: User) {
  await user.click(screen.getByRole('button', { name: /end training/i }))
}

async function startNewTrainingSession(user: User) {
  await user.click(screen.getByRole('button', { name: /new training session/i }))
}

/** The hits and misses recorded against one slot type this session. */
function slotTally(name: string): { hits: string; misses: string } {
  const row = within(screen.getByRole('table', { name: /per slot/i })).getByRole('row', {
    name: new RegExp(`^${name}`, 'i'),
  })
  const [hits, misses] = within(row).getAllByRole('cell')
  return { hits: hits.textContent!.trim(), misses: misses.textContent!.trim() }
}

describe('ending a training session', () => {
  it('offers End Training while the session is running', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    expect(screen.getByRole('button', { name: /end training/i })).toBeInTheDocument()
  })

  it('closes the session and shows a summary', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    await drillOne(user)
    await endTraining(user)

    expect(screen.getByRole('heading', { name: /training session/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /reveal/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /end training/i })).not.toBeInTheDocument()
  })

  it('counts the pegs attempted in that session only', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    // Only consecutive repeats are forbidden, so four drills may well revisit a
    // peg. What the summary must report is how many distinct pegs were seen.
    const drilled = new Set<string>()
    for (let drill = 0; drill < 4; drill += 1) {
      drilled.add(await drillOne(user))
    }
    await endTraining(user)
    expect(screen.getByText(`You drilled ${drilled.size} pegs.`)).toBeInTheDocument()

    await startNewTrainingSession(user)
    await drillOne(user)
    await endTraining(user)

    expect(screen.getByText('You drilled 1 peg.')).toBeInTheDocument()
  })

  it('reports hits and misses per slot type', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    await drillOne(user, ['object'])
    await drillOne(user, ['object', 'action'])
    await endTraining(user)

    expect(slotTally('Person')).toEqual({ hits: '2', misses: '0' })
    expect(slotTally('Action')).toEqual({ hits: '1', misses: '1' })
    expect(slotTally('Object')).toEqual({ hits: '0', misses: '2' })
  })

  it('names the pegs whose strength changed during the session', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    const first = await drillOne(user, ['person'])
    await endTraining(user)

    const changes = screen.getByRole('list', { name: /changed strength/i })
    expect(within(changes).getByRole('listitem')).toHaveTextContent(first)
    expect(within(changes).getByRole('listitem')).toHaveTextContent(/untried/i)
    expect(within(changes).getByRole('listitem')).toHaveTextContent(/weak/i)
  })

  it('says so plainly when no peg changed strength', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    await endTraining(user)

    expect(screen.queryByRole('list', { name: /changed strength/i })).not.toBeInTheDocument()
    expect(screen.getByText(/no peg changed strength/i)).toBeInTheDocument()
  })

  it('starts a new session with fresh counts', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    await drillOne(user, ['object'])
    await endTraining(user)
    await startNewTrainingSession(user)
    await endTraining(user)

    expect(screen.getByText(/0 pegs/i)).toBeInTheDocument()
    expect(slotTally('Object')).toEqual({ hits: '0', misses: '0' })
  })

  it('never writes a derived strength into the persisted document', async () => {
    const user = userEvent.setup()
    await startDrilling(user)

    await drillOne(user, ['object'])
    await endTraining(user)

    const raw = JSON.stringify(persistedDocument())
    expect(raw).not.toMatch(/strength|untried|learning|solid|weak/i)
    expect(persistedDocument().attempts).toHaveLength(3)
  })
})
