import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { goTo, renderApp, writeDrillablePegs, writeSlot, type User } from '../test/app'

const goToDrill = (user: User) => goTo(user, /drill/i)
const goToSetup = (user: User) => goTo(user, /setup/i)

describe('the Drill unlock gate', () => {
  it('lets the user move between Setup and the Drill', async () => {
    const user = userEvent.setup()
    renderApp()

    await goToDrill(user)
    expect(screen.getByRole('heading', { name: /drill/i })).toBeInTheDocument()
    expect(screen.queryByRole('table', { name: /pao system/i })).not.toBeInTheDocument()

    await goToSetup(user)
    expect(screen.getByRole('table', { name: /pao system/i })).toBeInTheDocument()
  })

  it('shows the Drill as visibly locked, with the count still to go', async () => {
    const user = userEvent.setup()
    renderApp()

    await goToDrill(user)

    expect(screen.getByText(/5 to go/i)).toBeInTheDocument()
    expect(screen.getByText(/complete 5 pegs/i)).toBeInTheDocument()
  })

  it('does not count pegs with one or two slots filled', async () => {
    const user = userEvent.setup()
    renderApp()

    writeDrillablePegs(['01', '02', '03', '04'])
    writeSlot('05', 'person', 'Rain Man')
    writeSlot('05', 'action', 'counting')

    await goToDrill(user)

    expect(screen.getByText(/1 to go/i)).toBeInTheDocument()
  })

  it('unlocks when the fifth peg is completed, without a reload', async () => {
    const user = userEvent.setup()
    renderApp()

    writeDrillablePegs(['01', '02', '03', '04'])
    await goToDrill(user)
    expect(screen.getByText(/1 to go/i)).toBeInTheDocument()

    await goToSetup(user)
    writeDrillablePegs(['05'])
    await goToDrill(user)

    expect(screen.queryByText(/to go/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/complete 5 pegs/i)).not.toBeInTheDocument()
  })

  it('locks again when a counted peg loses a slot', async () => {
    const user = userEvent.setup()
    renderApp()

    writeDrillablePegs(['01', '02', '03', '04', '05'])
    await goToDrill(user)
    expect(screen.queryByText(/to go/i)).not.toBeInTheDocument()

    await goToSetup(user)
    writeSlot('03', 'object', '')
    await goToDrill(user)

    expect(screen.getByText(/1 to go/i)).toBeInTheDocument()
  })
})
