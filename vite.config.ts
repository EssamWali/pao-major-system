import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// The GitHub Pages base path is set by the `build` and `preview` scripts rather
// than here, so that `npm run dev` still serves from the root of localhost.
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // A screenshot saved into the project while the browser still holds the
      // file open takes the dev server down with an EBUSY watch error. Nothing
      // the app is built from is an image, so none of these are worth watching.
      ignored: ['**/*.png', '**/*.jpg', '**/*.jpeg', '**/*.gif', '**/*.webp', '**/test ss/**'],
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    // Seam A drives a hundred-row table through jsdom; some walkthroughs run
    // twenty drills end to end. The default five seconds is not enough, and a
    // test that times out mid-walkthrough goes on typing into the next test.
    testTimeout: 30_000,
  },
})
