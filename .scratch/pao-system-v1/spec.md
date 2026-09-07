# Spec: PAO System v1

Status: ready-for-agent

## Problem Statement

Building a Person-Action-Object mnemonic system over the numbers 00-99 means inventing and then
memorizing 300 associations. Both halves are painful, in different ways.

Authoring is tedious and error-prone. The Major System's digit-to-consonant mapping has to be
held in your head or looked up in another tab for every one of the 100 numbers, and there is
nothing to stop you reusing the same person at two different numbers — which quietly ruins both
pegs, because in a compound image you cannot tell which one fired.

Memorizing is worse. A spreadsheet of 100 pegs gives you no way to test yourself, no idea which
pegs are solid and which are shaky, and no record of whether you are improving. Most people
abandon their PAO System somewhere between authoring it and actually knowing it.

## Solution

A website where you author your own PAO System and then drill yourself on it.

Setup is a single table of all 100 numbers with three inputs each, showing the Major System
consonant sounds beside each number so you never have to look them up, and warning you when a
person, action or object is already used elsewhere. It saves as you type, and you can leave a
peg half-finished.

Once five pegs are complete, the Drill unlocks. It shows a number, you type the person, action
and object from memory, then reveal and grade yourself on each slot. Attempts are recorded per
slot, so a Progress grid of all 100 numbers can show you exactly where your system is weak — and
a peg is only as strong as its weakest slot.

Everything lives in your own browser. No account, no server. A one-click export gives you a JSON
backup you can import on another machine.

## User Stories

### Setup

1. As a new visitor, I want to land directly on Setup, so that I can start building my PAO
   System without navigating anywhere first.
2. As a new visitor, I want a short explanation of what a PAO System is, so that I understand
   what I am being asked to fill in.
3. As someone authoring pegs, I want to see all 100 numbers from 00 to 99 in one table, so that
   I can see the shape of my whole system at once.
4. As someone authoring pegs, I want each number shown as two digits with a leading zero, so
   that the table scans evenly.
5. As someone authoring pegs, I want three inputs per number labelled person, action and object,
   so that I know what each slot is for.
6. As someone authoring pegs, I want my typing saved automatically when I leave a field, so that
   I never lose work by forgetting to save.
7. As someone authoring pegs, I want my pegs to still be there when I come back tomorrow, so
   that I can build my system over several sittings.
8. As someone authoring pegs, I want to see the Major System consonant sounds for each number,
   so that I do not have to keep a phonetics chart open in another tab.
9. As someone authoring pegs, I want Phonetic Hints shown by default, so that I get the help
   without having to discover a setting.
10. As someone who has learned the phonetics, I want to toggle Phonetic Hints off, so that the
    table is less cluttered.
11. As someone authoring pegs, I want my hint toggle preference remembered, so that I do not
    have to set it every visit.
12. As someone authoring pegs, I want to type whatever word I like even if it does not fit the
    phonetics, so that the tool never blocks a peg I am happy with.
13. As someone authoring pegs, I want to fill in only the person for a number and come back for
    the action later, so that I can capture ideas as they arrive.
14. As someone authoring pegs, I want to be warned when I reuse a person, action or object that
    already appears at another number, so that I do not silently break two pegs at once.
15. As someone authoring pegs, I want the duplicate warning to be advisory rather than blocking,
    so that I can deliberately reuse a word if I choose to.
16. As someone authoring pegs, I want the duplicate warning to name the other number involved,
    so that I can go and look at the conflict.
17. As someone authoring pegs, I want a running count of how many pegs are complete, so that I
    can see how far through the work I am.
18. As someone authoring pegs, I want to jump straight to a specific number, so that I do not
    have to scroll through a hundred rows to reach 87.
19. As someone authoring pegs, I want a wide, comfortable layout on a desktop, so that entering
    a hundred pegs is not cramped.

### Drill

20. As a learner, I want the Drill to be visible but locked until I have five Drillable pegs, so
    that I know it exists and what unlocks it.
21. As a learner, I want the lock to tell me how many more pegs I need, so that I know exactly
    how close I am.
22. As a learner, I want to be shown a random number from my Drillable pegs, so that I practise
    recall rather than recognition of an order.
23. As a learner, I want never to be shown the same peg twice in a row, so that a correct answer
    is not immediately handed back to me.
24. As a learner, I want incomplete pegs excluded from the Drill, so that I am never asked to
    recall a slot I have not written yet.
25. As a learner, I want to type the person, the action and the object before anything is
    revealed, so that seeing one slot does not hand me the other two.
26. As a learner, I want to reveal all three slots at once, so that I am grading genuine free
    recall.
27. As a learner, I want my answer shown beside the stored peg after reveal, so that I can
    compare them directly.
28. As a learner, I want each slot marked correct or incorrect automatically when my answer
    matches apart from case and punctuation, so that I do not have to grade the obvious cases by
    hand.
29. As a learner, I want to override the automatic grade on any slot, so that I am the final
    judge of whether the image actually fired.
30. As a learner, I want to grade each slot separately, so that getting the person but missing
    the object is recorded as what it was.
31. As a learner, I want no Phonetic Hints anywhere in the Drill, so that I am not handed the
    consonant skeleton of my own answer.
32. As a learner, I want to edit a peg from the reveal without leaving the Drill, so that I can
    fix a weak word at the moment I discover it.
33. As a learner, I want an edit made during a Drill to keep that peg's history, so that my
    progress record has no unexplained gaps.
34. As a learner, I want to keep drilling for as long as I like, so that the session length is
    mine to choose.
35. As a learner, I want an explicit End Training control, so that I decide when the session is
    over.
36. As a learner, I want a summary when I end training, so that I can see what I got and what I
    missed.
37. As a learner, I want the summary broken down per slot, so that I can see whether it is
    people, actions or objects that let me down.
38. As a learner, I want the summary to tell me which pegs changed strength during the session,
    so that I can see progress within a single sitting.
39. As a learner, I want to drill comfortably on my phone, so that I can practise in short gaps
    during the day.

### Progress

40. As a learner, I want a grid of all 100 numbers coloured by Peg Strength, so that I can see
    the state of my whole system at a glance.
41. As a learner, I want a peg's strength to reflect its weakest slot, so that a peg I half-know
    is not shown as if it were learned.
42. As a learner, I want to tell apart pegs I have never drilled from pegs I keep getting wrong,
    so that I know whether to practise them or rewrite them.
43. As a learner, I want to click a cell in the grid and land on that peg in Setup, so that I
    can rewrite a failing peg immediately.
44. As a learner, I want the Progress grid usable on my phone, so that I can check my state
    wherever I am.

### Backup

45. As a user, I want to export my whole PAO System to a file in one click, so that clearing my
    browser does not destroy hours of work.
46. As a user, I want the export to include my attempt history and settings, so that a restore
    puts me back exactly where I was.
47. As a user, I want to import an exported file, so that I can move my system to another
    machine.
48. As a user, I want importing to warn me clearly before it overwrites what I already have, so
    that I never lose a system by accident.
49. As a user, I want that warning to state how many pegs I have and how many are in the file,
    so that I can tell whether I am about to make a mistake.
50. As a user, I want an old export file to still be readable after the app changes, so that my
    backups do not silently rot.

## Implementation Decisions

### Application shape

- React with Vite, built to static files. There is no server and no backend of any kind; all
  data lives in the user's browser.
- Three screens: Setup, Drill, Progress. Whether these warrant a routing library or plain
  component state is left to implementation — three screens may not need a router.
- Single user. No accounts, no authentication, no sharing, no sync.
- Setup is designed desktop-first and may be cramped on a phone. Drill and Progress are designed
  mobile-first. This is a deliberate split, not an oversight: authoring happens in long sittings
  at a desk, drilling happens in short gaps on a phone.

### Domain rules

- A peg is a two-digit number from 00 to 99 with three slots: person, action, object.
- The peg key is a two-digit zero-padded string, not an integer. This keeps a later extension to
  three digits a data change rather than a rewrite.
- A peg is Drillable only when all three slots are non-empty. Partial pegs persist but are never
  served in a Drill.
- The Drill unlocks at five Drillable pegs.
- Peg Strength is derived, never stored, and has four states:
  - **Untried** — no attempts recorded.
  - **Weak** — any slot below 50% correct over its last five attempts.
  - **Learning** — anything else.
  - **Solid** — the last three attempts on every slot were correct.
- A peg is as strong as its weakest slot.

### Phonetics

- Digit to consonant sounds: 0 is s/z/soft-c, 1 is t/d/th, 2 is n, 3 is m, 4 is r, 5 is l, 6 is
  ch/j/sh/soft-g, 7 is k/hard-c/hard-g/q, 8 is f/v, 9 is p/b. Vowels and w/h/y are free.
- Phonetic Hints are display-only. They are never validated against user input, never stored on
  a peg, and never shown during a Drill. See ADR 0001.
- The hint toggle is a persisted user setting scoped to Setup. It does not appear in the Drill.

### Drill mechanics

- Peg selection is uniform random across Drillable pegs, with the single constraint that the
  immediately preceding peg is not repeated.
- Weakness-weighted selection is out of scope, but every Attempt is recorded from day one so
  that adding it later starts with real history rather than a cold start.
- An Attempt records the peg, the slot, whether it was correct, and when it happened. Attempts
  are per slot, never per peg — per-slot data cannot be reconstructed from per-peg data later.
- Grading is performed by the user. The automatic match is a convenience that pre-fills the
  verdict and is always overridable.
- Normalization for the automatic match folds case, strips punctuation, and collapses
  whitespace. It does not attempt stemming, synonyms, or fuzzy distance.

### Duplicate detection

- Duplicates are detected across all pegs, within a slot type, using the same normalization as
  the grader, and compared for exact equality only.
- Semantic similarity is explicitly not attempted. A warning that fires on resemblance rather
  than equality gets ignored, which is worse than no warning at all.
- The warning is inline and advisory. It never blocks saving.

### Persistence

- Browser localStorage is the only store.
- The persisted document contains the pegs, the full attempt history, the user's settings, and a
  schema version number. The version is present from the first release so that a future shape
  change can migrate or reject old data rather than misread it.
- Export writes that document as a single JSON file. Import replaces the entire document.
- Import is destructive by design. Merge is not offered because merging at slot granularity has
  ambiguous semantics — it is undefined whose version of a given slot should win — and a restore
  the user cannot fully trust is worse than one that is predictable and loud.
- Import is gated behind a confirmation that states the concrete numbers on both sides: how many
  pegs exist now, and how many are in the file.

### Modules

- A **pure core** module with no React and no storage dependency, holding answer normalization,
  Peg Strength derivation from attempt history, the phonetic lookup, and export/import
  serialization.
- A **persistence** module wrapping localStorage reads and writes and owning the schema version.
- Screen components for Setup, Drill and Progress.

## Testing Decisions

A good test here describes behaviour a user could observe and says nothing about how it is
achieved. Tests drive the interface, not the internals: they may name what appears on screen,
what the user types, and what survives a reload, but not component names, hook names, state
variables, or storage key layout. A test that breaks when a component is renamed was testing the
wrong thing.

Two seams, chosen deliberately.

**Seam A — the app through the DOM.** The primary seam, and the one to prefer for anything
expressible as user behaviour. The app is rendered in jsdom and driven exactly as a user drives
it: typing into the Setup table, toggling hints, completing pegs, unlocking and running a Drill,
revealing, grading, editing inline, ending training, reading the Progress grid, exporting and
importing. Real localStorage is used rather than a mock, cleared between tests, so persistence
and reload behaviour are genuinely exercised rather than simulated. Almost every user story
above is verifiable at this seam.

**Seam B — the pure core.** Table-driven tests directly against the pure core module. This
second seam exists because two of its concerns have combinatorial input spaces that are
prohibitively expensive to reach through the UI. Peg Strength is defined over the last five
attempts and three consecutive correct answers, so reaching one interesting case through Seam A
would take roughly fifteen drill interactions — per case. Normalization's value is a wide table
of input pairs, not three DOM walkthroughs. Phonetic lookup and serialization round-tripping are
tested here for the same reason.

No other seams. There is deliberately no seam for the persistence wrapper, the peg selection
logic, the individual screen components, or routing. Those are exercised through Seam A or not
at all. A seam per module would let tests calcify the internal structure, which is the thing
most likely to change while the behaviour stays the same.

Stack: Vitest, React Testing Library, and `@testing-library/user-event`, in a jsdom environment.
Vitest because it shares Vite's configuration and transform pipeline, so the project carries one
build toolchain rather than two.

There is no prior art in this repo — this is the first code in it, so these tests set the
conventions later work should follow.

## Out of Scope

- **Reverse drilling**, from a person/action/object back to a number. A real skill, but a
  different one, and shipping one direction well beats shipping two half-built.
- **Weakness-weighted peg selection.** Deferred deliberately until there is real attempt history
  to design it against; the data is recorded from day one so it can be added without a cold
  start.
- **A number-to-image codec** rendering an arbitrary long number as a sequence of PAO images.
  Nearly trivial once the system exists, and worth nothing before it does.
- **Three-digit pegs, 000 to 999.** The data model must not preclude them; nothing else about
  them is in scope.
- User accounts, server-side storage, cross-device sync, and sharing a PAO System with another
  person.
- Any validation, scoring, or filtering of user input against Major System phonetics. See ADR
  0001.
- Semantic or fuzzy duplicate detection.
- Suggesting or generating candidate words for a peg. The user authors every word.
- Merging on import.
- A README, and enabling GitHub Pages. Both belong after there is a build to deploy.

## Further Notes

The repository is greenfield. `docs/CONTEXT.md` holds the domain glossary, and its vocabulary should
be used throughout the implementation — in identifiers as well as in prose. `docs/adr/` holds one
decision so far, on phonetics being hinted and never enforced.

The riskiest part of this product is not any single feature but the gap between authoring and
knowing. A user who fills in a hundred pegs and never drills them has gained nothing. The
five-peg unlock, the visible lock with its countdown, and the Progress grid all exist to close
that gap, and are worth protecting when scope needs cutting.

The second risk is data loss. There is exactly one copy of a user's PAO System, in one browser,
and it represents hours of creative work that cannot be regenerated. Export is not a convenience
feature and should not be treated as one.
