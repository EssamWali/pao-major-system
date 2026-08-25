# 09: Peg Strength and the Progress grid

**What to build:** The Progress screen — a grid of all 100 numbers, each coloured by its Peg
Strength, so the user can see the state of their whole PAO System at a glance.

The grid is 10 by 10, covering 00 to 99, and it is the payoff for recording attempts per slot.
The four states must be visually distinguishable, and Untried in particular must be
distinguishable from Weak: a peg never drilled and a peg repeatedly failed call for completely
different responses — practise the first, rewrite the second — and a grid that conflates them is
worse than no grid.

Clicking a cell lands on that peg in Setup, so a failing peg can be rewritten immediately. This
makes the grid navigation as well as information.

If ticket 08 has already landed, the strength derivation it introduced in the pure core is
reused here rather than reimplemented; whichever of the two lands first owns it.

Progress is designed mobile-first, so the user can check their state wherever they are.

**Blocked by:** 06.

**Status:** ready-for-agent (implemented)

- [x] A grid shows all 100 numbers from 00 to 99
- [x] Each cell is coloured according to that peg's strength
- [x] Untried, Weak, Learning and Solid are visually distinguishable from one another
- [x] A peg with no attempts reads as Untried, not as Weak
- [x] A peg's colour reflects its weakest slot
- [x] Colours update after a drill without requiring a reload
- [x] Clicking a cell lands on that peg in Setup, ready to edit
- [ ] The grid is usable on a narrow phone-sized viewport

## Comments

**Implemented.** Each cell names its strength in its accessible label as well as colouring it, so the four states never depend on telling colours apart. Picking a cell lands on that peg in Setup with its person focused.

The narrow-viewport criterion is left unticked: the layout is written mobile-first in CSS, but jsdom has no layout engine, so nothing in the suite actually proves it. It wants a look in a real browser.
