# 05: Drill unlock gate

**What to build:** The Drill as a reachable screen, locked until the user has five Drillable
pegs, with a countdown saying how many more are needed.

A peg is Drillable only when all three slots are filled. Partial pegs do not count toward the
five and are never served in a drill, because drilling half a peg teaches half an image.

The lock is visible rather than hidden. A user who cannot yet drill should still see that
drilling exists and know exactly what unlocks it — "Complete 5 pegs to start drilling, 2 to go".
A hidden door is confusing; a locked one with a count on it is motivating.

This ticket introduces navigation between screens. The Drill screen itself does nothing beyond
showing its locked or unlocked state; the actual drill loop is ticket 06.

Whether three screens warrant a routing library or plain component state is an implementation
choice, not a requirement.

**Blocked by:** 02.

**Status:** ready-for-agent (implemented)

- [x] The user can navigate between Setup and the Drill
- [x] With fewer than five Drillable pegs, the Drill is visibly present and visibly locked
- [x] The lock states how many more complete pegs are required, and the number is correct
- [x] Pegs with one or two slots filled do not count toward the five
- [x] Completing a fifth peg unlocks the Drill without requiring a reload
- [x] Emptying a slot on a counted peg re-locks the Drill if it drops below five

## Comments

**Implemented.** The Drill is reachable from the first visit and visibly locked with a live countdown. Partial pegs never count, and the gate follows the pegs in both directions without a reload.
