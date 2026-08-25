import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../App'

/** Everything a user did survives closing the tab; re-rendering from scratch is
 *  the closest jsdom gets to a reload, and it reads the same real localStorage. */
function reload() {
  screen.getByRole('heading', { name: /pao major system/i })
  document.body.innerHTML = ''
  return render(<App />)
}

describe('authoring pegs', () => {
  it('saves a slot when the user leaves the field, with no explicit save action', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Person for 42'), 'Rain Man')
    await user.tab()

    expect(screen.queryByRole('button', { name: /^save$/i })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Person for 42')).toHaveValue('Rain Man')
  })

  it('still holds the work after a reload', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Person for 42'), 'Rain Man')
    await user.type(screen.getByLabelText('Action for 42'), 'counting')
    await user.type(screen.getByLabelText('Object for 42'), 'toothpicks')
    await user.tab()

    reload()

    expect(screen.getByLabelText('Person for 42')).toHaveValue('Rain Man')
    expect(screen.getByLabelText('Action for 42')).toHaveValue('counting')
    expect(screen.getByLabelText('Object for 42')).toHaveValue('toothpicks')
  })

  it('keeps a half-finished peg rather than rejecting or clearing it', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Person for 07'), 'Sherlock Holmes')
    await user.tab()

    reload()

    expect(screen.getByLabelText('Person for 07')).toHaveValue('Sherlock Holmes')
    expect(screen.getByLabelText('Action for 07')).toHaveValue('')
    expect(screen.getByLabelText('Object for 07')).toHaveValue('')
  })

  it('counts only the pegs with all three slots filled', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByText(/0 of 100 pegs complete/i)).toBeInTheDocument()

    await user.type(screen.getByLabelText('Person for 07'), 'Sherlock Holmes')
    await user.tab()
    expect(screen.getByText(/0 of 100 pegs complete/i)).toBeInTheDocument()

    await user.type(screen.getByLabelText('Action for 07'), 'deducing')
    await user.type(screen.getByLabelText('Object for 07'), 'a pipe')
    await user.tab()
    expect(screen.getByText(/1 of 100 pegs complete/i)).toBeInTheDocument()
  })

  it('jumps straight to a number without scrolling for it', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/jump to/i), '87')
    await user.click(screen.getByRole('button', { name: /jump/i }))

    expect(screen.getByLabelText('Person for 87')).toHaveFocus()
  })
})
