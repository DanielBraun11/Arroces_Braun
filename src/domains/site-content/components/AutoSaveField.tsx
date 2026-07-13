import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useUpdateSiteContentValue } from '../hooks/useAdminSiteContent'

interface Props {
  fieldKey: string
  label: string
  initialValue: string
}

const CONFIRMATION_TIMEOUT_MS = 2500

export function AutoSaveField({ fieldKey, label, initialValue }: Props) {
  const [value, setValue] = useState(initialValue)
  const [justSaved, setJustSaved] = useState(false)
  const mutation = useUpdateSiteContentValue()
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  function save() {
    if (value === initialValue) return
    mutation.mutate(
      { key: fieldKey, value },
      {
        onSuccess: () => {
          setJustSaved(true)
          if (timeoutRef.current) clearTimeout(timeoutRef.current)
          timeoutRef.current = setTimeout(() => setJustSaved(false), CONFIRMATION_TIMEOUT_MS)
        },
      },
    )
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      event.currentTarget.blur()
      save()
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldKey} className="text-xs tracking-wide text-muted uppercase">
        {label}
      </label>
      <input
        id={fieldKey}
        value={value}
        onChange={(e) => {
          setValue(e.target.value)
          setJustSaved(false)
        }}
        onBlur={save}
        onKeyDown={handleKeyDown}
        className="w-full border-0 border-b border-accent/30 bg-transparent py-2 text-foreground outline-none focus:border-accent"
      />
      <span className="h-4 text-xs">
        {mutation.isPending && <span className="text-muted">Guardando…</span>}
        {!mutation.isPending && justSaved && (
          <span className="font-medium text-accent">✓ Guardado</span>
        )}
        {!mutation.isPending && mutation.isError && (
          <span className="text-destructive">No se ha podido guardar, inténtalo de nuevo</span>
        )}
      </span>
    </div>
  )
}
