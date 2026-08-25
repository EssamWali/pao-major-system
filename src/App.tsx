import { useCallback, useState } from 'react'
import { Backup } from './screens/Backup'
import { Drill } from './screens/Drill'
import { Progress } from './screens/Progress'
import { Setup } from './screens/Setup'
import { UnreadableDocument } from './screens/UnreadableDocument'
import { withSlot, type PegKey, type Slot } from './core/pegs'
import { chooseNextPeg } from './core/drill'
import { recordAttempts, regradeAttempt, type Grades } from './core/attempts'
import type { PaoDocument } from './core/document'
import {
  startSession,
  summarizeSession,
  type SessionSummary,
  type TrainingSession,
} from './core/session'
import { usePaoDocument } from './usePaoDocument'

/** Three screens do not need a routing library; which one is showing is plain
 *  component state. */
const SCREENS = ['setup', 'drill', 'progress'] as const
type Screen = (typeof SCREENS)[number]

const SCREEN_LABELS: Record<Screen, string> = {
  setup: 'Setup',
  drill: 'Drill',
  progress: 'Progress',
}

export function App() {
  const pao = usePaoDocument()
  const [screen, setScreen] = useState<Screen>('setup')
  // A Training Session outlives a detour to Setup: only End Training closes it.
  const [session, setSession] = useState<TrainingSession | null>(null)
  const [summary, setSummary] = useState<SessionSummary | null>(null)
  // A peg the user asked to go and edit, from the Progress grid.
  const [pegToOpen, setPegToOpen] = useState<PegKey | null>(null)
  // The peg the Drill is currently asking about. It lives here rather than in
  // the Drill so that stepping over to Setup and back keeps the question, and
  // so the peg just answered is still known when the next one is chosen.
  const [servedPeg, setServedPeg] = useState<PegKey | null>(null)
  // Whether the peg on show has already been graded. A new Training Session
  // must never open on a peg the last one just answered.
  const [servedPegAnswered, setServedPegAnswered] = useState(false)
  const { update } = pao
  const attempts = pao.document.attempts
  const pegs = pao.document.pegs

  const writeSlot = useCallback(
    (key: PegKey, slot: Slot, value: string) => {
      update((current) => ({ ...current, pegs: withSlot(current.pegs, key, slot, value) }))
    },
    [update],
  )

  const servePeg = useCallback((pegKey: PegKey | null) => {
    setServedPeg(pegKey)
    setServedPegAnswered(false)
  }, [])

  const gradeAttempts = useCallback(
    (pegKey: PegKey, grades: Grades, at: string) => {
      setServedPegAnswered(true)
      update((current) => ({
        ...current,
        attempts: recordAttempts(current.attempts, pegKey, grades, at),
      }))
    },
    [update],
  )

  const regrade = useCallback(
    (pegKey: PegKey, slot: Slot, at: string, correct: boolean) => {
      update((current) => ({
        ...current,
        attempts: regradeAttempt(current.attempts, pegKey, slot, at, correct),
      }))
    },
    [update],
  )

  const startTraining = useCallback(() => {
    setSummary(null)
    setSession(startSession(attempts))
    if (servedPegAnswered) servePeg(chooseNextPeg(pegs, servedPeg))
  }, [attempts, pegs, servedPeg, servedPegAnswered, servePeg])

  const endTraining = useCallback(() => {
    if (session === null) return
    setSummary(summarizeSession(attempts, session))
    setSession(null)
  }, [attempts, session])

  const openPegInSetup = useCallback((pegKey: PegKey) => {
    setPegToOpen(pegKey)
    setScreen('setup')
  }, [])

  const { replace } = pao
  const replaceDocument = useCallback(
    (next: PaoDocument) => {
      replace(next)
      // The restored history is not the one this session was measuring itself
      // against, so the session it belonged to is over - and the peg it was
      // asking about may not even exist in the document that just arrived.
      setSession(null)
      setSummary(null)
      servePeg(null)
    },
    [replace, servePeg],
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
            pegs={pegs}
            showPhoneticHints={pao.document.settings.showPhoneticHints}
            onWriteSlot={writeSlot}
            onToggleHints={toggleHints}
            pegToOpen={pegToOpen}
            onPegOpened={() => setPegToOpen(null)}
          />
        )}
        {screen === 'drill' && (
          <Drill
            pegs={pegs}
            session={session}
            summary={summary}
            servedPeg={servedPeg}
            onServePeg={servePeg}
            onGrade={gradeAttempts}
            onRegrade={regrade}
            onWriteSlot={writeSlot}
            onStartTraining={startTraining}
            onEndTraining={endTraining}
          />
        )}
        {screen === 'progress' && <Progress attempts={attempts} onOpenPeg={openPegInSetup} />}
      </main>
      <footer className="app-footer">
        <Backup document={pao.document} onReplaceDocument={replaceDocument} />
      </footer>
    </div>
  )
}
