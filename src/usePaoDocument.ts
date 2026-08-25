import { useEffect, useRef, useState } from 'react'
import { emptyDocument, type PaoDocument } from './core/document'
import { loadDocument, saveDocument, type StoredDocument } from './storage/store'

export type PaoDocumentHandle = {
  document: PaoDocument
  update: (change: (current: PaoDocument) => PaoDocument) => void
  replace: (document: PaoDocument) => void
  stored: StoredDocument
}

/**
 * The whole application's state: one persisted document, written back to
 * localStorage on every change. A document this version cannot read is left
 * strictly alone.
 */
export function usePaoDocument(): PaoDocumentHandle {
  const [stored] = useState<StoredDocument>(loadDocument)
  const readable = stored.status !== 'unreadable'
  const [document, setDocument] = useState<PaoDocument>(() =>
    stored.status === 'unreadable' ? emptyDocument() : stored.document,
  )

  const persisted = useRef(false)
  useEffect(() => {
    if (!readable) return
    if (!persisted.current) {
      persisted.current = true
      if (stored.status === 'loaded') return
    }
    saveDocument(document)
  }, [document, readable, stored.status])

  return {
    document,
    stored,
    update: (change) => setDocument((current) => change(current)),
    replace: (next) => setDocument(next),
  }
}
