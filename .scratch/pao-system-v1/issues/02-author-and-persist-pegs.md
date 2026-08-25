# 02: Author and persist pegs

**What to build:** The Setup screen, where a user writes their PAO System. This is the spine of
the product and the largest ticket in the set.

A new visitor lands directly on Setup and sees a short explanation of what a PAO System is,
followed by a table of all 100 numbers from 00 to 99, each shown as two zero-padded digits, each
with three inputs labelled person, action and object. Typing into a slot and leaving the field
saves it. Closing the browser and coming back tomorrow, the work is still there.

A peg may be left half-finished — a person with no action saves perfectly well, because ideas
arrive one slot at a time and losing them to a validation rule would be maddening.

The screen shows a running count of how many pegs are complete, and offers a way to jump
straight to a given number so that reaching 87 does not mean scrolling a hundred rows.

This ticket introduces persistence for the whole application. Storage is browser localStorage
and nothing else. The persisted document holds the pegs, an attempt history (empty for now), the
user's settings, and a schema version number. The version must be present from this first
release so that a later change of shape can migrate or reject old data rather than misread it.

The layout is desktop-first. It is expected to be cramped on a phone and the design should not
be distorted trying to prevent that — see the spec for why.

**Blocked by:** 01.

**Status:** ready-for-agent (implemented)

- [x] A first-time visitor lands on Setup and sees an explanation of what a PAO System is
- [x] All 100 numbers from 00 to 99 are present, each rendered as two digits with a leading zero
- [x] Each number has three inputs, clearly labelled person, action and object
- [x] Typing in a slot and leaving the field persists that value without any explicit save action
- [x] Values survive a full reload of the application
- [x] A peg with only some slots filled persists correctly and is not rejected or cleared
- [x] A visible count reports how many pegs have all three slots filled
- [x] The user can jump directly to a chosen number without scrolling to find it
- [x] The persisted document contains pegs, attempt history, settings, and a schema version
- [x] Data written by this version is readable by this version after reload, and a document with
      an unrecognised schema version is not silently misread

## Comments

**Implemented.** Setup lands a first-time visitor on all 100 zero-padded numbers with three labelled slots each. Leaving a field commits it; half-written pegs persist untouched. The persisted document carries pegs, attempts, settings and a schema version, and one written under an unrecognised version is reported rather than read or overwritten.
