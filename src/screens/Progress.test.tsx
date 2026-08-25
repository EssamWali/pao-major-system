import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { drillPrompted, goTo, renderApp, writeDrillablePegs, type User } from '../test/app'

const FIVE_PEGS = ['01', '02', '03', '04', '05']

function grid() {
  return screen.getByRole('group', { name: /peg strength/i })
}

function cellFor(key: string) {
  return within(grid()).getByRole('button', { name: new RegExp(`^${key}\\b`) })
}

function strengthOf(key: string) {
  return cellFor(key).getAttribute('aria-label')!.replace(`${key}, `, '')
}

const drillOne = (user: User, { correct }: { correct: boolean }) =>
  drillPrompted(user, correct ? [] : ['person', 'action', 'object'])

describe('the Progress grid', () => {
  it('shows all 100 numbers from 00 to 99', async () => {
    const user = userEvent.setup()
    renderApp()
    await goTo(user, /progress/i)

    expect(within(grid()).getAllByRole('button')).toHaveLength(100)
    for (const key of ['00', '09', '42', '87', '99']) {
      expect(cellFor(key)).toBeInTheDocument()
    }
  })

  it('reads a peg with no attempts as Untried, not as Weak', async () => {
    const user = userEvent.setup()
    renderApp()
    writeDrillablePegs(FIVE_PEGS)
    await goTo(user, /progress/i)

    expect(strengthOf('01')).toMatch(/untried/i)
    expect(strengthOf('99')).toMatch(/untried/i)
    expect(within(grid()).queryAllByRole('button', { name: /weak/i })).toHaveLength(0)
  })

  it('tells the four strengths apart, and updates after a drill without a reload', async () => {
    const user = userEvent.setup()
    renderApp()
    writeDrillablePegs(FIVE_PEGS)
    await goTo(user, /drill/i)

    const missed = await drillOne(user, { correct: false })
    const hit = await drillOne(user, { correct: true })

    await goTo(user, /progress/i)
    expect(strengthOf(missed)).toMatch(/weak/i)
    expect(strengthOf(hit)).toMatch(/learning/i)
    expect(strengthOf('99')).toMatch(/untried/i)

    // Solid needs the last three attempts on every slot to be right, so keep
    // drilling correctly until some peg has earned it.
    await goTo(user, /drill/i)
    for (let round = 0; round < 30; round += 1) {
      await drillOne(user, { correct: true })
    }
    await goTo(user, /progress/i)

    expect(within(grid()).queryAllByRole('button', { name: /solid/i }).length).toBeGreaterThan(0)
  })

  it('gives each strength its own colour', async () => {
    const user = userEvent.setup()
    renderApp()
    writeDrillablePegs(FIVE_PEGS)
    await goTo(user, /drill/i)

    const missed = await drillOne(user, { correct: false })
    const hit = await drillOne(user, { correct: true })
    await goTo(user, /progress/i)

    const colours = new Set(
      [missed, hit, '99'].map((key) => getComputedStyle(cellFor(key)).backgroundColor),
    )
    expect(colours.size).toBe(3)
  })

  it('lands on that peg in Setup, ready to edit', async () => {
    const user = userEvent.setup()
    renderApp()
    await goTo(user, /progress/i)

    await user.click(cellFor('87'))

    expect(screen.getByRole('table', { name: /pao system/i })).toBeInTheDocument()
    expect(screen.getByLabelText('Person for 87')).toHaveFocus()
  })

  it('can be used twice running on the same peg', async () => {
    const user = userEvent.setup()
    renderApp()

    await goTo(user, /progress/i)
    await user.click(cellFor('87'))
    await goTo(user, /progress/i)
    await user.click(cellFor('87'))

    expect(screen.getByLabelText('Person for 87')).toHaveFocus()
  })
})
