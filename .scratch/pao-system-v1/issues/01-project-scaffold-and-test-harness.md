# 01: Project scaffold and test harness

**What to build:** A React application built with Vite that runs in a browser, plus a test
suite that runs. This ticket delivers no user-facing behaviour — it is the prefactor that makes
every following ticket easy, and it is the only ticket in this set without a demoable feature.

The test stack is Vitest with React Testing Library, `@testing-library/user-event`, and a jsdom
environment. Vitest is chosen because it shares Vite's configuration and transform pipeline, so
the project carries one build toolchain rather than two. Tests must be able to render the app
and interact with it through the DOM, and must have a working `localStorage` that is cleared
between tests — this is Seam A, and every later ticket depends on it working properly.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent (implemented)

- [x] The development server starts and serves a page in a browser
- [x] A production build completes and emits static files
- [x] The test command runs and reports results
- [x] At least one test renders the application through React Testing Library and asserts on
      something visible in the DOM
- [x] `localStorage` is available inside tests and is cleared between them, so no test can leak
      state into another
- [x] The build output is suitable for static hosting — no server-side rendering, no backend
      process, no runtime environment variables

## Comments

**Implemented.** Vite + React + TypeScript building to static files, with Vitest, React Testing Library and `@testing-library/user-event` in jsdom as Seam A. `localStorage` is real and cleared before and after every test. Dev server and `vite preview` both verified serving.
