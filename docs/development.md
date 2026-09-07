# Development

Maintainer notes: how the tests are organised, how the site is deployed, and where the data lives.

## Testing

Two seams, chosen deliberately.

**Seam A** drives the app through the DOM in jsdom, exactly as a user drives it, against real
`localStorage` cleared between tests. Almost everything is verifiable here, and it is the seam to
prefer for anything expressible as user behaviour. `src/test/app.tsx` holds the vocabulary for it.

**Seam B** tests the pure core directly, for the handful of things with input spaces too large to
reach through the UI: Peg Strength over constructed histories, normalization's table of input
pairs, the phonetic lookup, and serialization round-trips.

There is deliberately no seam for the persistence wrapper, peg selection, or individual screens. A
seam per module would let the tests calcify the internal structure, which is the thing most likely
to change while the behaviour stays the same. Tests may name what appears on screen, what the user
types, and what survives a reload, not component names, hook names, or storage layout.

Seam A drives a hundred-row table through jsdom and some walkthroughs run twenty drills end to
end, so `vite.config.ts` sets `testTimeout` to 30 seconds. A test that times out mid-walkthrough
goes on typing into the next test.

```sh
npm test           # the full suite, once
npm run test:watch # vitest in watch mode
npm run typecheck  # tsc --noEmit
```

## Deploying

Pushing to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`), but only
after typecheck and the full suite pass. The workflow needs enabling once under
**Settings → Pages → Source → GitHub Actions**.

The site is served from a subpath, which the `--base=/pao-major-system/` flag on the `build` and
`preview` scripts accounts for. It sits there rather than in `vite.config.ts` so that `npm run dev`
keeps serving from `http://localhost:5173/`: a base in the config applies to the dev server too,
which then redirects the root away to `/pao-major-system/`.

## Where the data lives

The whole document is one `localStorage` entry under the key `pao-major-system`. Storage is per
origin, so the deployed site and a local dev server keep entirely separate data. Moving a PAO
System between them means exporting from one and importing into the other.

Vite's file watcher ignores image files and the `test ss/` directory: a screenshot saved into the
project while the browser still holds the file open otherwise takes the dev server down with an
`EBUSY` watch error.

## Screenshots

`scripts/screenshots.mjs` regenerates the images in `docs/img/` under headless Chrome, seeding a
synthetic PAO System into `localStorage` before load. The header comment explains how to run it.
Playwright is not a dependency of the project; install it with `--no-save`.

## Domain vocabulary

`docs/CONTEXT.md` holds the domain glossary, and its vocabulary is used throughout the code as well
as the prose. `docs/adr/` holds the decisions, currently one: phonetics are hinted and never
enforced. The missing validation is a decision, not an oversight.
