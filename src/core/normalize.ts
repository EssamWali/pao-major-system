/**
 * The one normalization in the product. The drill grader and the Setup
 * duplicate check both read it, so the two can never drift apart.
 *
 * It folds case, strips punctuation and collapses whitespace, and does nothing
 * cleverer: no stemming, no synonyms, no fuzzy distance.
 */
export function normalizeAnswer(value: string): string {
  return (
    value
      .toLocaleLowerCase()
      // An apostrophe closes a word up - O'Brien is one name, not two - while
      // every other mark separates.
      .replace(/['\u2018\u2019\u02bc\u0060\u00b4]/g, '')
      .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  )
}

/** Two answers match when they normalize to the same non-empty string. Two
 *  blanks are not a match: nothing was recalled. */
export function matchesAnswer(a: string, b: string): boolean {
  const left = normalizeAnswer(a)
  return left !== '' && left === normalizeAnswer(b)
}
