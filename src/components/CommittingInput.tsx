import { useEffect, useRef, useState } from 'react'

type CommittingInputProps = {
  label: string
  value: string
  onCommit: (value: string) => void
  className?: string
  dataAttributes?: Record<string, string>
}

/**
 * A text field that holds a draft while the user types and writes it when they
 * leave, so nothing in this app ever needs an explicit save button. Setup and
 * the drill reveal share it, which is what makes an edit made mid-drill behave
 * exactly like one made on Setup.
 */
export function CommittingInput({
  label,
  value,
  onCommit,
  className,
  dataAttributes,
}: CommittingInputProps) {
  const [draft, setDraft] = useState(value)
  const committed = useRef(value)

  useEffect(() => {
    if (value !== committed.current) {
      committed.current = value
      setDraft(value)
    }
  }, [value])

  function commit() {
    const written = draft.trim()
    if (written === committed.current) return
    committed.current = written
    setDraft(written)
    onCommit(written)
  }

  return (
    <input
      type="text"
      className={className}
      aria-label={label}
      autoComplete="off"
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      {...dataAttributes}
    />
  )
}
