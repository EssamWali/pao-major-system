# Phonetic hints are shown, never enforced

Setup displays the Major System consonant sounds for each number as a toggleable hint, but
never validates what the user types against them. Enforcement was rejected because phonetic
validation of arbitrary names is genuinely ambiguous: "Kate Bush" for 71 carries the
consonants K-T-B-SH, and whether the trailing sounds disqualify it depends on a convention
reasonable people disagree on. A validator would reject pegs the user is happy with, and
fighting the tool over a peg is worse than an unvalidated one.

## Consequences

Phonetics stay presentation-only. They are a static digit-to-sound lookup used for display
and are never stored on a peg, so a peg carries no record of whether it is phonetically
sound. Adding validation later would require deciding the convention this ADR declined to
decide.
