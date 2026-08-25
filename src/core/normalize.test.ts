import { describe, expect, it } from 'vitest'
import { matchesAnswer, normalizeAnswer } from './normalize'

describe('normalizing an answer', () => {
  it.each([
    ['folds case', 'Rain Man', 'rain man'],
    ['trims surrounding whitespace', '  Rain Man  ', 'rain man'],
    ['collapses runs of whitespace', 'Rain\t\n  Man', 'rain man'],
    ['strips full stops', 'Dr. No', 'dr no'],
    ['strips apostrophes', "O'Brien", 'obrien'],
    ['strips curly apostrophes', '\u2019Enry \u2019Iggins', 'enry iggins'],
    ['strips hyphens as a separator', 'Jean-Luc', 'jean luc'],
    ['strips em dashes as a separator', 'Jean\u2014Luc', 'jean luc'],
    ['strips commas and brackets', 'Holmes, Sherlock (the detective)', 'holmes sherlock the detective'],
    ['strips exclamation and question marks', 'Who?! Me!', 'who me'],
    ['strips quotation marks', '"Mad" Max', 'mad max'],
    ['keeps digits', 'Agent 007', 'agent 007'],
    ['keeps letters with diacritics', 'Amélie', 'amélie'],
    ['leaves an empty string empty', '   ', ''],
    ['leaves punctuation-only input empty', '...!', ''],
  ])('%s', (_name, input, expected) => {
    expect(normalizeAnswer(input)).toBe(expected)
  })

  it.each([
    ['rain man', 'Rain Man'],
    ['  RAIN   man ', 'rain man'],
    ["o'brien", 'OBrien'],
    ['dr. no', 'Dr No'],
  ])('matches %s against %s', (a, b) => {
    expect(matchesAnswer(a, b)).toBe(true)
  })

  it.each([
    ['does not stem', 'counting', 'count'],
    ['does not take synonyms', 'car', 'automobile'],
    ['does not measure fuzzy distance', 'Chaplin', 'Chapln'],
    ['does not match a substring', 'Chaplin', 'Charlie Chaplin'],
    ['does not match different words', 'Rain Man', 'Iron Man'],
  ])('%s: %s is not %s', (_name, a, b) => {
    expect(matchesAnswer(a, b)).toBe(false)
  })

  it('does not match two blanks', () => {
    expect(matchesAnswer('', '   ')).toBe(false)
  })
})
