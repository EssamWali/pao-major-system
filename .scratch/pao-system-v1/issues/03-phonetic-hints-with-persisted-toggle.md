# 03: Phonetic hints with persisted toggle

**What to build:** Major System consonant sounds shown beside each number on Setup, so that a
user authoring 100 pegs never has to keep a phonetics chart open in another tab.

The mapping is: 0 is s/z/soft-c, 1 is t/d/th, 2 is n, 3 is m, 4 is r, 5 is l, 6 is
ch/j/sh/soft-g, 7 is k/hard-c/hard-g/q, 8 is f/v, 9 is p/b. Vowels and w/h/y are free and carry
no digit. A two-digit number shows the sounds for both of its digits, in order.

Hints are on by default, so the help arrives without the user having to discover a setting. A
toggle turns them off for someone who has learned the phonetics and wants a less cluttered
table, and that preference is remembered across visits.

Hints are display-only. What the user types is never validated, scored, or filtered against
them, and no phonetic information is ever stored on a peg. This is a deliberate decision
recorded in ADR 0001 — read it before implementing, because a future reader will otherwise
assume the missing validation is an oversight and try to "fix" it.

The phonetic lookup belongs in the pure core module and is tested at Seam B.

**Blocked by:** 02.

**Status:** ready-for-agent (implemented)

- [x] Each number on Setup displays the consonant sounds its digits encode, in digit order
- [x] The full digit-to-sound mapping is correct for all ten digits
- [x] Hints are visible by default for a first-time visitor
- [x] A toggle hides and shows the hints
- [x] The toggle state survives a reload
- [x] Input that does not fit the phonetics is accepted and saved exactly like any other input
- [x] No phonetic data is written into a peg

## Comments

**Implemented.** Sounds shown per digit in digit order, on by default, toggleable, preference persisted. Display-only throughout: nothing is validated against them and no phonetic data reaches a peg. See ADR 0001.
