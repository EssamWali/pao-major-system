/**
 * A Peg is a two-digit number from 00 to 99 together with the person, action and
 * object a user has assigned to it. The three components are Slots.
 */
export const SLOTS = ['person', 'action', 'object'] as const

export type Slot = (typeof SLOTS)[number]

export type Peg = Record<Slot, string>

/** Peg keys are zero-padded strings, never integers, so a later extension to
 *  three digits is a data change rather than a rewrite. */
export type PegKey = string

export const EMPTY_PEG: Peg = { person: '', action: '', object: '' }

export const PEG_KEYS: readonly PegKey[] = Object.freeze(
  Array.from({ length: 100 }, (_, n) => String(n).padStart(2, '0')),
)

export const SLOT_LABELS: Record<Slot, string> = {
  person: 'Person',
  action: 'Action',
  object: 'Object',
}

/** Pegs are stored sparsely: a key with no written slots is simply absent. */
export type PaoSystem = Record<PegKey, Peg>

export function pegAt(pegs: PaoSystem, key: PegKey): Peg {
  return pegs[key] ?? EMPTY_PEG
}

/** A peg is Drillable only when all three slots are non-empty. */
export function isDrillable(peg: Peg | undefined): boolean {
  if (!peg) return false
  return SLOTS.every((slot) => peg[slot].trim() !== '')
}

export function drillablePegKeys(pegs: PaoSystem): PegKey[] {
  return PEG_KEYS.filter((key) => isDrillable(pegs[key]))
}

export function countDrillablePegs(pegs: PaoSystem): number {
  return drillablePegKeys(pegs).length
}

/** Writing a slot; a peg whose every slot ends up empty is dropped entirely. */
export function withSlot(pegs: PaoSystem, key: PegKey, slot: Slot, value: string): PaoSystem {
  const next: PaoSystem = { ...pegs, [key]: { ...pegAt(pegs, key), [slot]: value } }
  if (SLOTS.every((s) => next[key][s] === '')) {
    delete next[key]
  }
  return next
}
