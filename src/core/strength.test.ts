import { describe, expect, it } from 'vitest'
import type { Attempt } from './attempts'
import type { Slot } from './pegs'
import { pegStrength, strengthByPeg } from './strength'

/**
 * A history written as one character per attempt, oldest first: `c` correct,
 * `x` incorrect. Reaching any of these cases through the UI would take roughly
 * fifteen drill interactions apiece, which is exactly why this seam exists.
 */
function history(spec: Partial<Record<Slot, string>>, pegKey = '42'): Attempt[] {
  const attempts: Attempt[] = []
  for (const [slot, marks] of Object.entries(spec)) {
    ;[...marks].forEach((mark, index) => {
      attempts.push({
        pegKey,
        slot: slot as Slot,
        correct: mark === 'c',
        at: new Date(Date.UTC(2026, 0, 1, 0, 0, index)).toISOString(),
      })
    })
  }
  return attempts
}

describe('deriving Peg Strength', () => {
  it('reads a peg with no attempts as Untried', () => {
    expect(pegStrength([], '42')).toBe('untried')
  })

  it('reads a peg with no attempts of its own as Untried, whatever other pegs did', () => {
    expect(pegStrength(history({ person: 'ccc' }, '07'), '42')).toBe('untried')
  })

  it.each([
    ['every slot right three times running', { person: 'ccc', action: 'ccc', object: 'ccc' }, 'solid'],
    ['more than three running', { person: 'cccccc', action: 'cccc', object: 'ccccc' }, 'solid'],
    ['an old miss outside the last three', { person: 'xccc', action: 'ccc', object: 'ccc' }, 'solid'],
    ['one slot only two attempts deep', { person: 'ccc', action: 'ccc', object: 'cc' }, 'learning'],
    ['a recent miss on one slot', { person: 'ccc', action: 'ccc', object: 'ccx' }, 'learning'],
    ['exactly half right on a slot', { person: 'cx', action: 'cx', object: 'cx' }, 'learning'],
    ['under half right on one slot', { person: 'ccc', action: 'ccc', object: 'xxc' }, 'weak'],
    ['a single miss and nothing else', { person: 'x' }, 'weak'],
    ['a single hit and nothing else', { person: 'c' }, 'learning'],
    ['every slot failing', { person: 'xxx', action: 'xxx', object: 'xxx' }, 'weak'],
  ])('reads %s as %s', (_name, spec, expected) => {
    expect(pegStrength(history(spec), '42')).toBe(expected)
  })

  it('counts only the last five attempts on a slot', () => {
    // Five early misses, then five hits: the misses have scrolled out of view.
    expect(pegStrength(history({ person: 'xxxxxccccc', action: 'ccc', object: 'ccc' }), '42')).toBe(
      'solid',
    )
    // The reverse: a long clean run undone by the last five.
    expect(pegStrength(history({ person: 'cccccxxxxx', action: 'ccc', object: 'ccc' }), '42')).toBe(
      'weak',
    )
  })

  it('makes a peg only as strong as its weakest slot', () => {
    const perfectPersonFailingObject = { person: 'ccccc', action: 'ccccc', object: 'xxxxx' }

    expect(pegStrength(history(perfectPersonFailingObject), '42')).toBe('weak')
  })

  it('does not let one peg’s history colour another', () => {
    const attempts = [
      ...history({ person: 'ccc', action: 'ccc', object: 'ccc' }, '07'),
      ...history({ person: 'xxx', action: 'xxx', object: 'xxx' }, '42'),
    ]

    const strengths = strengthByPeg(attempts)

    expect(strengths['07']).toBe('solid')
    expect(strengths['42']).toBe('weak')
    expect(strengths['99']).toBe('untried')
  })
})
