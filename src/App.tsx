import { useCallback, useState } from 'react'
import { Drill } from './screens/Drill'
import { Setup } from './screens/Setup'
import { UnreadableDocument } from './screens/UnreadableDocument'
import { withSlot, type PegKey, type Slot } from './core/pegs'
import { usePaoDocument } from './usePaoDocument'

/** Three screens do not need a routing library; which one is showing is plain
 *  component state. */
const SCREENS = ['setup', 'drill'] as const
type Screen = (typeof SCREENS)[number]

const SCREEN_LABELS: Record<Screen, string> = {
  setup: 'Setup',
  drill: 'Drill',
}

export function App() {
  const pao = usePaoDocument()
  const [screen, setScreen] = useState<Screen>('setup')
  const { update } = pao

  const writeSlot = useCallback(
    (key: PegKey, slot: Slot, value: string) => {
      update((current) => ({ ...current, pegs: withSlot(current.pegs, key, slot, value) }))
    },
    [update],
  )

  function toggleHints(showPhoneticHints: boolean) {
    update((current) => ({ ...current, settings: { ...current.settings, showPhoneticHints } }))
  }

  if (pao.stored.status === 'unreadable') {
    return (
      <div className="app">
        <header className="app-header">
          <h1>PAO Major System</h1>
        </header>
        <main>
          <UnreadableDocument failure={pao.stored.failure} />
        </main>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>PAO Major System</h1>
        <nav aria-label="Screens">
          {SCREENS.map((candidate) => (
            <button
              type="button"
              key={candidate}
              aria-current={screen === candidate ? 'page' : undefined}
              onClick={() => setScreen(candidate)}
            >
              {SCREEN_LABELS[candidate]}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {screen === 'setup' && (
          <Setup
            pegs={pao.document.pegs}
            showPhoneticHints={pao.document.settings.showPhoneticHints}
            onWriteSlot={writeSlot}
            onToggleHints={toggleHints}
          />
        )}
        {screen === 'drill' && <Drill pegs={pao.document.pegs} />}
      </main>
    </div>
  )
}
