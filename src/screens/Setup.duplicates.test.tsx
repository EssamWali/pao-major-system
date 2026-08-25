import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../App'

function rowFor(key: string) {
  return within(screen.getByRole('table', { name: /pao system/i })).getByRole('rowheader', {
    name: key,
  }).closest('tr') as HTMLElement
}

async function write(user: ReturnType<typeof userEvent.setup>, label: string, value: string) {
  const field = screen.getByLabelText(label)
  await user.clear(field)
  await user.type(field, value)
  await user.tab()
}

describe('warning about a reused word', () => {
  it('warns and names the other number when a person is reused', async () => {
    const user = userEvent.setup()
    render(<App />)

    await write(user, 'Person for 42', 'Rain Man')
    await write(user, 'Person for 87', 'Rain Man')

    const warning = within(rowFor('87')).getByRole('status')
    expect(warning).toHaveTextContent(/also/i)
    expect(warning).toHaveTextContent('42')
  })

  it('treats values differing only in case, punctuation or whitespace as duplicates', async () => {
    const user = userEvent.setup()
    render(<App />)

    await write(user, 'Object for 42', 'Dr. No')
    await write(user, 'Object for 87', '  dr no ')

    expect(within(rowFor('87')).getByRole('status')).toHaveTextContent('42')
  })

  it('does not flag values that merely resemble each other', async () => {
    const user = userEvent.setup()
    render(<App />)

    await write(user, 'Person for 42', 'Charlie Chaplin')
    await write(user, 'Person for 87', 'Chaplin')

    expect(within(rowFor('87')).queryByRole('status')).not.toBeInTheDocument()
  })

  it('does not flag a person against a matching action or object', async () => {
    const user = userEvent.setup()
    render(<App />)

    await write(user, 'Action for 42', 'boxing')
    await write(user, 'Person for 87', 'boxing')

    expect(within(rowFor('87')).queryByRole('status')).not.toBeInTheDocument()
  })

  it('saves the clashing value anyway, across a reload', async () => {
    const user = userEvent.setup()
    render(<App />)

    await write(user, 'Person for 42', 'Rain Man')
    await write(user, 'Person for 87', 'Rain Man')

    document.body.innerHTML = ''
    render(<App />)

    expect(screen.getByLabelText('Person for 87')).toHaveValue('Rain Man')
    expect(within(rowFor('87')).getByRole('status')).toHaveTextContent('42')
  })

  it('clears the warning once the duplicate is resolved', async () => {
    const user = userEvent.setup()
    render(<App />)

    await write(user, 'Person for 42', 'Rain Man')
    await write(user, 'Person for 87', 'Rain Man')
    expect(within(rowFor('87')).getByRole('status')).toBeInTheDocument()

    await write(user, 'Person for 87', 'Iron Man')

    expect(within(rowFor('87')).queryByRole('status')).not.toBeInTheDocument()
    expect(within(rowFor('42')).queryByRole('status')).not.toBeInTheDocument()
  })

  it('warns on both numbers that hold the duplicate', async () => {
    const user = userEvent.setup()
    render(<App />)

    await write(user, 'Person for 42', 'Rain Man')
    await write(user, 'Person for 87', 'Rain Man')

    expect(within(rowFor('42')).getByRole('status')).toHaveTextContent('87')
  })
})
