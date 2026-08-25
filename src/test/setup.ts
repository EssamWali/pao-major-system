import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'

// Seam A runs against real localStorage rather than a mock, so persistence and
// reload behaviour are genuinely exercised. Clearing it between tests is what
// stops one test leaking a PAO System into the next.
beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})
