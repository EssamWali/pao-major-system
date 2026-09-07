# PAO Major System

A browser app for building a personal Person-Action-Object mnemonic system over the numbers 00
to 99 and drilling it until it is known. A PAO System gives every two-digit number its own person,
action and object; once learned, a long number becomes a short scene: `42 17 08` is the person for
42 doing the action for 17 to the object for 08. The app holds the 300 associations, drills them
with per-slot feedback, and shows where the system is thin. Everything lives in the browser's
localStorage: no account, no server, no sync.

Live: https://essamwali.github.io/pao-major-system/

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/img/setup-dark.png">
  <img alt="The Setup screen: a table of numbers 00 to 99 with Major System sounds beside each number and inputs for person, action and object" src="docs/img/setup-light.png">
</picture>

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/img/drill-dark.png">
  <img alt="The Drill screen after revealing peg 50: person and action marked correct, object marked incorrect, each with an editable stored value" src="docs/img/drill-light.png" width="380">
</picture>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/img/progress-dark.png">
  <img alt="The Progress screen: a 10 by 10 grid of numbers coloured Untried, Weak, Learning or Solid" src="docs/img/progress-light.png" width="380">
</picture>
</p>

## The three screens

**Setup** shows all 100 numbers in one table with three inputs each. A field saves when it is
left, half-finished pegs are kept, and the Major System consonant sounds for each number are shown
beside it (toggleable). When a person, action or object already appears at another number, the
row says so; the warning is advisory and never blocks. A "Jump to number" box scrolls to a peg.

**Drill** unlocks once five pegs are complete; until then it shows a count of how many are still
needed. Each drill shows a number, takes all three slots from memory, and reveals all three at
once. Each slot is pre-graded by comparing the answer to the stored value and can be overruled with
a checkbox. The stored value is editable in place, so a bad peg can be rewritten without leaving
the drill. A training session runs until "End training", which shows a summary: pegs drilled,
hits and misses per slot, and every peg whose strength changed.

**Progress** colours all 100 numbers by Peg Strength. Clicking a cell opens that peg in Setup.

**Backup**, in the footer of every screen, exports the whole document (pegs, attempt history,
settings) as JSON and imports one back. Import replaces everything and asks first, stating the
peg counts on both sides. There is exactly one copy of a PAO System, in one browser; export is the
only backup.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/img/backup-dark.png">
  <img alt="The Backup section with an import awaiting confirmation: you have 57 pegs, the file has 40, replace everything or cancel" src="docs/img/backup-light.png" width="640">
</picture>

## How it works

React and Vite, built to static files. Three screens, no router; which screen is showing is
component state.

The persisted document is one localStorage entry holding the pegs, the full attempt history, the
settings, and a schema version. The version has been there since the first release so a later
change of shape can migrate or reject old data rather than misread it. A document written under a
version the app does not recognise is reported and left alone rather than overwritten.

Pegs are stored sparsely, keyed by zero-padded string (`"07"`), and a peg is Drillable only when
all three slots are filled. The Drill picks uniformly at random among Drillable pegs, never
serving the same peg twice in a row.

Attempts are recorded per slot, never per peg: each reveal writes three attempts under one
timestamp, and overruling a grade rewrites that attempt rather than adding another. Editing a peg
from the drill does not touch its history.

Answers are compared after one normalization, shared with the duplicate check: case is folded,
apostrophes are removed, other punctuation becomes a space, and whitespace is collapsed. There is
no stemming, no fuzzy matching, and two blanks never match.

Phonetic hints are a static digit-to-sound lookup, displayed but never validated against what is
typed and never stored on a peg. See `docs/adr/0001-hint-phonetics-never-enforce.md`.

### Peg Strength

Derived from the attempt history on every read and never stored. A peg is only as strong as its
weakest slot.

| Strength | Rule |
| --- | --- |
| Untried | No attempts on any slot. |
| Weak | Any slot is below half right over its last five attempts. |
| Solid | Every slot has at least three attempts and the last three were all right. |
| Learning | Everything else. |

The rules are checked in that order, so a peg with one weak slot is Weak even if the other two are
Solid.

## Running it

```sh
npm install
npm run dev        # dev server at http://localhost:5173/
npm test           # the full suite
npm run typecheck  # tsc --noEmit
npm run build      # static files into dist/
npm run preview    # serve the built output
```

Node 22 or newer. Pushing to `main` runs typecheck, tests and build, then deploys to GitHub Pages.

## Layout

| Path | What it holds |
| --- | --- |
| `src/core/` | Pure module, no React and no storage: document shape and parsing, attempts, Peg Strength, normalization, duplicates, phonetics, peg selection, training sessions. |
| `src/storage/store.ts` | The localStorage wrapper; the only file that reads and writes the key. |
| `src/screens/` | Setup, Drill, Progress, Backup, and the training-session summary. |
| `src/test/` | The Seam A test harness that drives the app through the DOM. |
| `docs/CONTEXT.md` | The domain glossary; its terms are used in the code as well as the prose. |
| `docs/adr/` | Architecture decision records. |
| `scripts/screenshots.mjs` | Regenerates the images in `docs/img/`. |

More: [docs/development.md](docs/development.md) (testing seams, deployment, where the data
lives), [docs/CONTEXT.md](docs/CONTEXT.md), [docs/adr/](docs/adr/).
