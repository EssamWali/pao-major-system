import type { ParseFailure } from '../core/document'
import { SCHEMA_VERSION } from '../core/document'

/**
 * Shown instead of the app when this browser holds a saved PAO System this
 * version cannot read. It deliberately offers no way forward that writes: the
 * user's only copy of hours of work is sitting in that store.
 */
export function UnreadableDocument({ failure }: { failure: ParseFailure }) {
  return (
    <section className="unreadable" aria-labelledby="unreadable-heading">
      <h2 id="unreadable-heading">Saved PAO System not recognised</h2>
      <p>
        {failure.reason === 'unknown-schema-version'
          ? `This browser holds a PAO System saved as schema version ${String(
              failure.schemaVersion,
            )}. This version of the app reads schema version ${SCHEMA_VERSION}.`
          : 'This browser holds saved data that is not a readable PAO System.'}
      </p>
      <p>
        Nothing has been changed and nothing will be written over it. Open the app in the version
        that wrote it, or clear this site&apos;s data if you have an export you can import.
      </p>
    </section>
  )
}
