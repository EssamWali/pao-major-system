import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { App } from '../App'

describe('landing on Setup', () => {
  it('shows a first-time visitor an explanation of what a PAO System is', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: /set ?up/i })).toBeInTheDocument()
    expect(screen.getByText(/person, action and object/i)).toBeInTheDocument()
  })

  it('shows all 100 numbers from 00 to 99 as two zero-padded digits', () => {
    render(<App />)

    const table = screen.getByRole('table', { name: /pao system/i })
    for (const key of ['00', '01', '09', '10', '42', '87', '99']) {
      expect(within(table).getByRole('rowheader', { name: key })).toBeInTheDocument()
    }
    expect(within(table).getAllByRole('rowheader')).toHaveLength(100)
    expect(within(table).queryByRole('rowheader', { name: '0' })).not.toBeInTheDocument()
  })

  it('gives every number three inputs labelled person, action and object', () => {
    render(<App />)

    expect(screen.getByLabelText('Person for 42')).toBeInTheDocument()
    expect(screen.getByLabelText('Action for 42')).toBeInTheDocument()
    expect(screen.getByLabelText('Object for 42')).toBeInTheDocument()
  })
})
