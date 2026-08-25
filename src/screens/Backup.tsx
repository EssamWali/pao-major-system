import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import {
  countPegsIn,
  parseDocument,
  serializeDocument,
  SCHEMA_VERSION,
  type PaoDocument,
  type ParseFailure,
} from '../core/document'
import { countDrillablePegs } from '../core/pegs'

type BackupProps = {
  document: PaoDocument
  onReplaceDocument: (document: PaoDocument) => void
}

/** A file the user chose, parsed and waiting on their answer. */
type PendingImport = {
  fileName: string
  document: PaoDocument
}

export const EXPORT_FILE_NAME = 'pao-system.json'

/**
 * Export is not a convenience feature. There is exactly one copy of a user's
 * PAO System, living in one browser, representing hours of creative work that
 * cannot be regenerated, and clearing site data would otherwise destroy it
 * permanently. This is the only backup this product has.
 */
export function Backup({ document, onReplaceDocument }: BackupProps) {
  const [pending, setPending] = useState<PendingImport | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const href = useMemo(
    () => `data:application/json;charset=utf-8,${encodeURIComponent(serializeDocument(document))}`,
    [document],
  )

  function clearChosenFile() {
    if (fileInput.current) fileInput.current.value = ''
  }

  async function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setPending(null)
    setProblem(null)

    let text: string
    try {
      text = await readText(file)
    } catch {
      setProblem('That file could not be opened. Nothing has been changed.')
      clearChosenFile()
      return
    }

    const parsed = parseDocument(text)
    if (!parsed.ok) {
      setProblem(describeFailure(parsed))
      clearChosenFile()
      return
    }

    setPending({ fileName: file.name, document: parsed.document })
  }

  function replaceEverything() {
    if (!pending) return
    onReplaceDocument(pending.document)
    setPending(null)
    clearChosenFile()
  }

  function cancel() {
    setPending(null)
    clearChosenFile()
  }

  return (
    <section className="backup" aria-labelledby="backup-heading">
      <h2 id="backup-heading">Backup</h2>
      <p className="backup-explanation">
        Your PAO System lives only in this browser. Export it somewhere safe.
      </p>

      <div className="backup-actions">
        <a className="backup-export" href={href} download={EXPORT_FILE_NAME}>
          Export my PAO System
        </a>

        <label className="backup-import">
          Import a backup
          <input ref={fileInput} type="file" accept="application/json,.json" onChange={chooseFile} />
        </label>
      </div>

      {problem !== null && (
        <p className="backup-problem" role="alert">
          {problem}
        </p>
      )}

      {pending !== null && (
        <ReplaceConfirmation
          current={pegCountOf(document)}
          file={pegCountOf(pending.document)}
          fileName={pending.fileName}
          onReplace={replaceEverything}
          onCancel={cancel}
        />
      )}
    </section>
  )
}

/** How much work a document holds, in both the senses a user might mean. */
type PegCount = {
  written: number
  complete: number
}

type ReplaceConfirmationProps = {
  current: PegCount
  file: PegCount
  fileName: string
  onReplace: () => void
  onCancel: () => void
}

/**
 * Import replaces the whole document; merging is deliberately not offered,
 * because merging at slot granularity has genuinely ambiguous semantics and a
 * restore the user cannot fully trust is worse than one that is predictable
 * and loud.
 *
 * Which is why this states the concrete numbers on both sides. "You have 43
 * pegs. This file has 100. Replace?" is a question a user can answer
 * correctly; "Are you sure?" is not.
 */
function ReplaceConfirmation({
  current,
  file,
  fileName,
  onReplace,
  onCancel,
}: ReplaceConfirmationProps) {
  return (
    <div
      className="backup-confirm"
      role="alertdialog"
      aria-labelledby="backup-confirm-heading"
      aria-modal="false"
    >
      <h3 id="backup-confirm-heading">Replace your PAO System?</h3>
      <p>
        You have {describe(current)}. The file {fileName} has {describe(file)}. Importing replaces
        everything you have now, including your attempt history. This cannot be undone.
      </p>
      <div className="backup-confirm-actions">
        <button type="button" onClick={onReplace}>
          Replace everything
        </button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  )
}

function readText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error)
    reader.onload = () => resolve(String(reader.result))
    reader.readAsText(file)
  })
}

function pegCountOf(document: PaoDocument): PegCount {
  return { written: countPegsIn(document), complete: countDrillablePegs(document.pegs) }
}

/**
 * Setup counts complete pegs, but a half-written peg is still work an import
 * would destroy. Saying both is what makes this a question the user can answer
 * correctly, which "Are you sure?" never is.
 */
function describe({ written, complete }: PegCount): string {
  return `${written} ${written === 1 ? 'peg' : 'pegs'}, ${complete} of them complete`
}

function describeFailure(failure: ParseFailure): string {
  if (failure.reason === 'unknown-schema-version') {
    return `That file is saved as schema version ${String(
      failure.schemaVersion,
    )}, and this version of the app reads schema version ${SCHEMA_VERSION}. Nothing has been changed.`
  }
  return 'That file could not be read as a PAO System. Nothing has been changed.'
}
