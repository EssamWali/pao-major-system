# 10: Export and import

**What to build:** A one-click export of the user's entire PAO System to a JSON file, and an
import that restores it.

This is not a convenience feature and should not be built as one. There is exactly one copy of a
user's PAO System, living in one browser, and it represents hours of creative work that cannot
be regenerated. Clearing site data would otherwise destroy it permanently. Export is the only
backup this product has.

The exported file contains the pegs, the full attempt history, the user's settings, and the
schema version. A restore must put the user back exactly where they were, including their
progress — not just their words. The schema version is what stops old backups silently rotting
when the document shape changes later.

Import replaces the entire document. Merging is deliberately not offered: merging at slot
granularity has genuinely ambiguous semantics — it is undefined whose version of a given slot
should win — and a restore the user cannot fully trust is worse than one that is predictable and
loud.

Because import is destructive, it is gated behind a confirmation that states the concrete
numbers on both sides: how many pegs exist now, and how many are in the file. "You have 43 pegs.
This file has 100. Replace?" is a question a user can answer correctly; "Are you sure?" is not.

Serialization and its round trip belong in the pure core module and are tested at Seam B.

**Blocked by:** 06.

**Status:** ready-for-agent

- [ ] Export produces a single JSON file in one action
- [ ] The export contains pegs, attempt history, settings and a schema version
- [ ] Importing a file exported by the same version restores pegs, history and settings
      identically
- [ ] After a restore, Progress and any strength-derived display match the original state
- [ ] Import asks for confirmation before replacing anything
- [ ] The confirmation states both the current peg count and the file's peg count
- [ ] Declining the confirmation leaves existing data completely untouched
- [ ] A malformed or non-JSON file is rejected without destroying existing data
- [ ] A file with an unrecognised schema version is rejected rather than partially applied
