import type { PegKey } from './pegs'

/**
 * The Major System's digit-to-consonant convention. Vowels and w/h/y are free
 * and carry no digit.
 *
 * These sounds are display-only: a Phonetic Hint is never validated against
 * what the user types and never stored on a peg. See ADR 0001 — the missing
 * validation is a decision, not an oversight.
 */
const DIGIT_SOUNDS: Record<string, readonly string[]> = {
  '0': ['s', 'z', 'soft c'],
  '1': ['t', 'd', 'th'],
  '2': ['n'],
  '3': ['m'],
  '4': ['r'],
  '5': ['l'],
  '6': ['ch', 'j', 'sh', 'soft g'],
  '7': ['k', 'hard c', 'hard g', 'q'],
  '8': ['f', 'v'],
  '9': ['p', 'b'],
}

export function soundsForDigit(digit: string): string[] {
  return [...(DIGIT_SOUNDS[digit] ?? [])]
}

/** The sounds a number encodes, one group per digit, in digit order. */
export function phoneticHint(key: PegKey): string[][] {
  return [...key].map(soundsForDigit)
}
