# 04: Duplicate warnings

**What to build:** An inline warning on Setup when a person, action or object the user has just
written already appears at another number.

This matters more than it looks. Reusing the same person at two numbers is the most reliable way
a PAO System rots, because in a compound image built from several pegs you cannot tell which peg
fired, and both degrade together. The user needs to know at the moment they create the clash,
not months later when recall starts failing for no visible reason.

Duplicates are compared within a slot type — a person is checked against other people, not
against objects — using the same normalization the drill grader uses, so the two can never drift
apart. Comparison is exact equality after normalization and nothing more. Semantic similarity is
explicitly not attempted: "Chaplin" against "Charlie Chaplin" is catchable, "Chaplin" against
"that little tramp guy" is not, and a warning that fires on resemblance rather than equality
gets ignored, which is worse than no warning at all.

The warning is advisory and never blocks saving. A user may deliberately reuse a word, and the
tool does not get a veto. It names the other number involved so the user can go and look at the
conflict.

**Blocked by:** 02.

**Status:** ready-for-agent (implemented)

- [x] Entering a value that already exists in the same slot type at another number shows a
      warning
- [x] The warning names the other number that holds the clashing value
- [x] Values differing only in case, punctuation or surrounding whitespace are treated as
      duplicates
- [x] Values that merely resemble each other are not flagged
- [x] A person is not flagged against a matching action or object
- [x] The warning never prevents the value from being saved
- [x] Resolving the clash clears the warning

## Comments

**Implemented.** Warnings are within a slot type, exact after the same normalization the drill grader uses, advisory, and name every other number holding the value.
