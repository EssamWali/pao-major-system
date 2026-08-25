import { Setup } from './screens/Setup'
import { UnreadableDocument } from './screens/UnreadableDocument'
import { withSlot, type PegKey, type Slot } from './core/pegs'
import { usePaoDocument } from './usePaoDocument'

export function App() {
  const pao = usePaoDocument()

  function writeSlot(key: PegKey, slot: Slot, value: string) {
    pao.update((current) => ({ ...current, pegs: withSlot(current.pegs, key, slot, value) }))
  }

  function toggleHints(showPhoneticHints: boolean) {
    pao.update((current) => ({
      ...current,
      settings: { ...current.settings, showPhoneticHints },
    }))
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>PAO Major System</h1>
      </header>
      <main>
        {pao.stored.status === 'unreadable' ? (
          <UnreadableDocument failure={pao.stored.failure} />
        ) : (
          <Setup
            pegs={pao.document.pegs}
            showPhoneticHints={pao.document.settings.showPhoneticHints}
            onWriteSlot={writeSlot}
            onToggleHints={toggleHints}
          />
        )}
      </main>
    </div>
  )
}
