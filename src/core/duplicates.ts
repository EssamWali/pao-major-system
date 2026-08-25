import { normalizeAnswer } from './normalize'
import { PEG_KEYS, SLOTS, type PaoSystem, type PegKey, type Slot } from './pegs'

/** One slot of one peg holding a value that also appears at other numbers. */
export type SlotDuplicate = {
  slot: Slot
  otherKeys: PegKey[]
}

export type DuplicatesByPeg = Record<PegKey, SlotDuplicate[]>

/**
 * Reusing the same person at two numbers is the most reliable way a PAO System
 * rots: in a compound image you cannot tell which peg fired, and both degrade
 * together.
 *
 * Clashes are found within a slot type — a person against other people, never
 * against objects — using the same normalization as the drill grader, and
 * compared for exact equality only. Resemblance is deliberately not attempted:
 * a warning that fires on resemblance gets ignored, which is worse than no
 * warning at all.
 */
export function findDuplicates(pegs: PaoSystem): DuplicatesByPeg {
  const duplicates: DuplicatesByPeg = {}

  for (const slot of SLOTS) {
    const keysByValue = new Map<string, PegKey[]>()

    for (const key of PEG_KEYS) {
      const value = normalizeAnswer(pegs[key]?.[slot] ?? '')
      if (value === '') continue
      const keys = keysByValue.get(value)
      if (keys) keys.push(key)
      else keysByValue.set(value, [key])
    }

    for (const keys of keysByValue.values()) {
      if (keys.length < 2) continue
      for (const key of keys) {
        const otherKeys = keys.filter((other) => other !== key)
        duplicates[key] = [...(duplicates[key] ?? []), { slot, otherKeys }]
      }
    }
  }

  return duplicates
}
