# 06: The drill loop

**What to build:** The recall exercise itself, and the recording of every Attempt. This is the
heart of the product and the second-largest ticket in the set.

A number from the user's Drillable pegs appears. The user types the person, the action and the
object from memory. Nothing is revealed until all three have been attempted, and then all three
reveal at once — never one slot at a time. This is not a UI preference: revealing the person
first will very often hand the user the action and object, because that is exactly the
associative chain a PAO System builds, and grading those later slots after the leak would
measure cued recall rather than free recall, corrupting the data every other feature reads.

After reveal, the user's answers appear beside the stored peg for direct comparison. Each slot is
pre-graded correct or incorrect by comparing the two after normalization — folding case,
stripping punctuation, collapsing whitespace, and nothing cleverer. No stemming, no synonyms, no
fuzzy distance. The pre-grade is a convenience for the obvious cases and is always overridable
on any slot, because the user is the only authority on whether the image actually fired.

Every Attempt is recorded: which peg, which slot, whether it was correct, and when. Attempts are
per slot, never per peg — a user will have pegs where the person is solid and the object never
sticks, and per-slot data cannot be reconstructed from per-peg data afterwards. Nothing in this
ticket reads the history back; tickets 08, 09 and 10 do.

Peg selection is uniform random across Drillable pegs, with one constraint: never the same peg
twice in a row. Weakness-weighted selection is explicitly out of scope, which is why the history
must be recorded correctly from the very first drill — so that adding weighting later starts
with real data rather than a cold start.

No Phonetic Hints appear anywhere in the Drill, and the hint toggle does not appear here either.
For 71, showing the consonant skeleton would hand the user most of their own answer.

The Drill is designed mobile-first. Drilling is a ninety-second activity done in short gaps, and
if it needs a laptop it will happen far less often.

Normalization belongs in the pure core module and is tested at Seam B with a wide table of input
pairs.

**Blocked by:** 05.

**Status:** ready-for-agent (implemented)

- [x] A number from the user's Drillable pegs is presented, with three inputs for the slots
- [x] Only Drillable pegs are ever presented
- [x] Nothing about the stored peg is revealed before the user reveals it
- [x] Revealing shows all three slots at once
- [x] The user's answers are shown beside the stored peg after reveal
- [x] Each slot is pre-graded by normalized comparison, and answers differing only in case,
      punctuation or whitespace are graded correct
- [x] Every slot's grade can be overridden by the user in either direction
- [x] One Attempt is recorded per slot, capturing peg, slot, correctness and time
- [x] Attempts persist across a reload
- [x] Consecutive prompts are never the same peg
- [x] No Phonetic Hint and no hint toggle appears anywhere in the Drill
- [ ] The Drill is usable on a narrow phone-sized viewport

## Comments

**Implemented.** All three slots reveal at once and are pre-graded by normalized comparison, overridable in either direction. One Attempt per slot records peg, slot, correctness and time; an override rewrites that attempt rather than adding a second. Selection never repeats the peg just answered - including across a detour to another screen, which a review caught.

The narrow-viewport criterion is left unticked: the layout is written mobile-first in CSS, but jsdom has no layout engine, so nothing in the suite actually proves it. It wants a look in a real browser.
