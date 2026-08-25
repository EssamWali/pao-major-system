# 08: End Training and session summary

**What to build:** An explicit End Training control that closes a Training Session and shows a
summary of it.

A Training Session runs as long as the user wants — there is no fixed round length and no
automatic stopping point. The user decides when it is over, and pressing End Training produces
the summary.

The summary reports what happened in that session only: how many pegs were attempted, and the
hits and misses broken down per slot type, so the user can see whether it is people, actions or
objects that let them down. It also names the pegs whose Peg Strength changed during the
session, which is what turns a session into visible progress rather than a pile of answers.

Peg Strength has four states, derived from attempt history and never stored:

- **Untried** — no attempts recorded
- **Weak** — any slot below 50% correct over its last five attempts
- **Learning** — anything else
- **Solid** — the last three attempts on every slot were correct

A peg is as strong as its weakest slot: a peg where the person is perfect and the object always
fails is a broken peg, not a two-thirds-working one.

Strength derivation belongs in the pure core module and is tested at Seam B with table-driven
cases over constructed attempt histories. Reaching these cases through the UI would take roughly
fifteen drill interactions per case, which is exactly why that second seam exists.

**Blocked by:** 06.

**Status:** ready-for-agent (implemented)

- [x] An End Training control is available during a Training Session
- [x] Ending training presents a summary and closes the session
- [x] The summary counts the pegs attempted in that session only, not all time
- [x] Hits and misses are reported per slot type
- [x] Pegs whose strength changed during the session are named
- [x] The four strength states are derived correctly from attempt history
- [x] A peg's strength equals that of its weakest slot
- [x] Strength is derived on read and never persisted
- [x] Starting a new Training Session begins with fresh session counts

## Comments

**Implemented.** Strength is derived on every read and never stored. End Training and the summary stay available even when an edit re-locks the Drill mid-session - a review caught both sitting behind the unlock. A session counts attempts rather than comparing clock times, so two drills a millisecond apart stay distinct.
