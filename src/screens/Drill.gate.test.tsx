import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../App'
import { writeDrillablePegs, writeSlot } from '../test/authoring'

async function goToDrill(user: ReturnType<typeof userEvent.setup>) {
  await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: /drill/i }))
}

async function goToSetup(user: ReturnType<typeof userEvent.setup>) {
  await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: /setup/i }))
}

describe('the Drill unlock gate', () => {
  it('lets the user move between Setup and the Drill', async () => {
    const user = userEvent.setup()
    render(<App />)

    await goToDrill(user)
    expect(screen.getByRole('heading', { name: /drill/i })).toBeInTheDocument()
    expect(screen.queryByRole('table', { name: /pao system/i })).not.toBeInTheDocument()

    await goToSetup(user)
    expect(screen.getByRole('table', { name: /pao system/i })).toBeInTheDocument()
  })

  it('shows the Drill as visibly locked, with the count still to go', async () => {
    const user = userEvent.setup()
    render(<App />)

    await goToDrill(user)

    expect(screen.getByText(/5 to go/i)).toBeInTheDocument()
    expect(screen.getByText(/complete 5 pegs/i)).toBeInTheDocument()
  })

  it('does not count pegs with one or two slots filled', async () => {
    const user = userEvent.setup()
    render(<App />)

    writeDrillablePegs(['01', '02', '03', '04'])
    writeSlot('05', 'person', 'Rain Man')
    writeSlot('05', 'action', 'counting')

    await goToDrill(user)

    expect(screen.getByText(/1 to go/i)).toBeInTheDocument()
  })

  it('unlocks when the fifth peg is completed, without a reload', async () => {
    const user = userEvent.setup()
    render(<App />)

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
    render(<App />)

    writeDrillablePegs(['01', '02', '03', '04', '05'])
    await goToDrill(user)
    expect(screen.queryByText(/to go/i)).not.toBeInTheDocument()

    await goToSetup(user)
    writeSlot('03', 'object', '')
    await goToDrill(user)

    expect(screen.getByText(/1 to go/i)).toBeInTheDocument()
  })
})
