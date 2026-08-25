import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../App'

function reload() {
  document.body.innerHTML = ''
  return render(<App />)
}

function rowFor(key: string) {
  return within(screen.getByRole('table', { name: /pao system/i })).getByRole('rowheader', {
    name: key,
  }).closest('tr') as HTMLElement
}

describe('phonetic hints on Setup', () => {
  it('shows the consonant sounds each number encodes, in digit order', () => {
    render(<App />)

    expect(within(rowFor('71')).getByText(/k.*hard c.*hard g.*q.*t.*d.*th/i)).toBeInTheDocument()
    expect(within(rowFor('42')).getByText(/^\s*r\b.*\bn\s*$/i)).toBeInTheDocument()
  })

  it('shows hints by default to a first-time visitor', () => {
    render(<App />)

    expect(screen.getByRole('checkbox', { name: /phonetic hints/i })).toBeChecked()
    expect(within(rowFor('42')).getByText(/r/)).toBeInTheDocument()
  })

  it('hides and shows the hints from a toggle', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('checkbox', { name: /phonetic hints/i }))
    expect(within(rowFor('42')).queryByText(/r/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: /phonetic hints/i }))
    expect(within(rowFor('42')).getByText(/r/)).toBeInTheDocument()
  })

  it('remembers the toggle across a reload', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('checkbox', { name: /phonetic hints/i }))
    reload()

    expect(screen.getByRole('checkbox', { name: /phonetic hints/i })).not.toBeChecked()
    expect(within(rowFor('42')).queryByText(/r/)).not.toBeInTheDocument()
  })

  it('accepts a word that does not fit the phonetics, and stores no phonetics on the peg', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Person for 42'), 'Zebedee')
    await user.tab()
    reload()

    expect(screen.getByLabelText('Person for 42')).toHaveValue('Zebedee')

    const stored = JSON.parse(localStorage.getItem(Object.keys(localStorage)[0])!)
    expect(stored.pegs['42']).toEqual({ person: 'Zebedee', action: '', object: '' })
  })
})
