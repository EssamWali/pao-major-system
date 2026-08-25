import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { renderApp } from './test/app'

describe('the application', () => {
  it('renders a page a visitor can see', () => {
    renderApp()

    expect(screen.getByRole('heading', { name: /pao/i })).toBeInTheDocument()
  })

  it('starts each test with an empty localStorage', () => {
    expect(localStorage.length).toBe(0)
    localStorage.setItem('leak-check', 'written by the previous test')
    expect(localStorage.length).toBe(1)
  })

  it('does not see what the previous test wrote to localStorage', () => {
    expect(localStorage.getItem('leak-check')).toBeNull()
  })
})
