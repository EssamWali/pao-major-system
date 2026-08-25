import { describe, expect, it } from 'vitest'
import { phoneticHint, soundsForDigit } from './phonetics'

describe('the Major System digit-to-sound mapping', () => {
  it.each([
    ['0', ['s', 'z', 'soft c']],
    ['1', ['t', 'd', 'th']],
    ['2', ['n']],
    ['3', ['m']],
    ['4', ['r']],
    ['5', ['l']],
    ['6', ['ch', 'j', 'sh', 'soft g']],
    ['7', ['k', 'hard c', 'hard g', 'q']],
    ['8', ['f', 'v']],
    ['9', ['p', 'b']],
  ])('maps %s to its consonant sounds', (digit, sounds) => {
    expect(soundsForDigit(digit)).toEqual(sounds)
  })
})

describe('the hint for a two-digit number', () => {
  it('gives the sounds for both digits, in digit order', () => {
    expect(phoneticHint('71')).toEqual([
      ['k', 'hard c', 'hard g', 'q'],
      ['t', 'd', 'th'],
    ])
  })

  it('does not collapse a repeated digit', () => {
    expect(phoneticHint('00')).toEqual([
      ['s', 'z', 'soft c'],
      ['s', 'z', 'soft c'],
    ])
  })

  it('reads the leading zero as a digit of its own', () => {
    expect(phoneticHint('09')).toEqual([
      ['s', 'z', 'soft c'],
      ['p', 'b'],
    ])
  })
})
