# 07: Inline peg edit from the reveal

**What to build:** The ability to rewrite a peg's slots from the drill reveal, without leaving
the Drill.

The drill is precisely where a user discovers a bad peg — the object that never sticks, the
person who turns out to be too bland. If fixing it means navigating to Setup, finding row 88 in
a hundred-row table, editing, and finding the way back, the user will shrug and carry on failing
that peg indefinitely. The fix has to be available at the moment of discovery.

An edit made here persists exactly as an edit made on Setup does, and the drill continues
afterwards.

Editing a slot does **not** clear that peg's attempt history. There is a real argument that it
should, since past misses were recorded against a different word — but silently deleting a user's
history is the more surprising behaviour, and a visible discontinuity the user can explain is
better than data that quietly vanishes.

**Blocked by:** 06.

**Status:** ready-for-agent (implemented)

- [x] Any slot of the revealed peg can be edited from within the Drill
- [x] The edited value persists and is visible on Setup
- [x] The edited value survives a reload
- [x] The drill continues after an edit without restarting the session
- [x] The peg's existing Attempts are still present after the edit
- [x] Emptying a slot so the peg is no longer Drillable stops it being served in later prompts

## Comments

**Implemented.** Setup and the reveal share one commit-on-blur field, so an edit made mid-drill behaves exactly like one made on Setup. Attempts are left alone; a slot emptied here drops the peg from later prompts without disturbing the drill in progress.
