# PAO Major System

Build a personal Person-Action-Object mnemonic system over the numbers 00 to 99, then drill
yourself on it until you know it.

A PAO System gives every two-digit number its own person, action and object. Once you know them,
a long number becomes a short film: `42 17 08` is the person for 42 doing the action for 17 to the
object for 08. Inventing 300 associations is tedious, and memorising them without feedback is
worse — most people abandon a PAO System somewhere between writing it down and actually knowing
it. This closes that gap.

Everything lives in your own browser. No account, no server, no sync.

## The three screens

**Setup** — all 100 numbers in one table, three inputs each. It saves as you leave a field, keeps
half-finished pegs, shows the Major System consonant sounds beside each number so you never need a
phonetics chart in another tab, and warns you when a person, action or object already appears
somewhere else. Reusing the same person at two numbers is the most reliable way a system rots.

**Drill** — unlocks once five pegs are complete. You get a number, write all three slots from
memory, and reveal all three at once. Each slot is pre-graded by comparing your answer to the
stored one, and you can overrule any of it: you are the only authority on whether the image
actually fired. A weak peg can be rewritten on the spot, without leaving the drill.

**Progress** — all 100 numbers coloured by Peg Strength, so you can see where the system is thin.
A peg is only as strong as its weakest slot. Click any cell to go and rewrite that peg.

**Backup** — one click exports your whole system, history and settings as JSON. There is exactly
one copy of your PAO System, in one browser, and it represents hours of work that cannot be
regenerated. Export is the only backup this has.

## Running it

```sh
npm install
npm run dev        # dev server
npm test           # the full suite
npm run typecheck  # tsc --noEmit
npm run build      # static files into dist/
npm run preview    # serve the built output
```

Node 22 or newer.

## How it is put together

React and Vite, built to static files. Three screens, no router — three screens do not need one.

- `src/core/` — a pure module with no React and no storage: answer normalization, Peg Strength,
  the phonetic lookup, peg selection, and the document's shape and parsing.
- `src/storage/` — the localStorage wrapper, and the only thing that knows the schema version.
- `src/screens/` — Setup, Drill, Progress, and Backup.

The persisted document holds the pegs, the full attempt history, your settings, and a schema
version. The version has been there since the first release so a later change of shape can migrate
or reject old data rather than misread it — a document written under a version this app does not
recognise is reported and left strictly alone rather than overwritten.

Attempts are recorded per slot, never per peg: you will have pegs whose person is solid and whose
object never sticks, and per-slot data cannot be reconstructed from per-peg data afterwards.

Peg Strength is derived on every read and never stored. **Untried** with no attempts, **Weak** when
any slot is below half right over its last five, **Solid** when the last three on every slot were
right, **Learning** otherwise.

`CONTEXT.md` holds the domain glossary, and its vocabulary is used throughout the code as well as
the prose. `docs/adr/` holds the decisions — currently one, on phonetics being hinted and never
enforced. Read it before adding validation: the missing validation is a decision, not an oversight.

## Testing

Two seams, chosen deliberately.

**Seam A** drives the app through the DOM in jsdom, exactly as a user drives it, against real
`localStorage` cleared between tests. Almost everything is verifiable here, and it is the seam to
prefer for anything expressible as user behaviour. `src/test/app.tsx` holds the vocabulary for it.

**Seam B** tests the pure core directly, for the handful of things with input spaces too large to
reach through the UI — Peg Strength over constructed histories, normalization's table of input
pairs, the phonetic lookup, and serialization round-trips.

There is deliberately no seam for the persistence wrapper, peg selection, or individual screens. A
seam per module would let the tests calcify the internal structure, which is the thing most likely
to change while the behaviour stays the same. Tests may name what appears on screen, what the user
types, and what survives a reload — not component names, hook names, or storage layout.

## Deploying

Pushing to `main` builds and publishes to GitHub Pages, but only after typecheck and the full suite
pass. Enable it once under **Settings → Pages → Source → GitHub Actions**.

The site is served from a subpath, which the `--base` flag on the `build` and `preview` scripts
accounts for. It sits there rather than in `vite.config.ts` so that `npm run dev` keeps serving
from `http://localhost:5173/` — a base in the config applies to the dev server too, which then
redirects the root away to `/pao-major-system/`.

One thing worth knowing: your system is stored per origin, so the deployed site and a local dev
server keep entirely separate data. Moving between them means exporting and importing.
