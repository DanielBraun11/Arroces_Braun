import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

const fieldBaseClasses =
  'w-full border-0 border-b bg-transparent py-2 text-foreground outline-none transition-colors duration-300 placeholder:text-muted/60'

function borderClasses(hasError: boolean) {
  return hasError ? 'border-destructive' : 'border-accent/30 focus:border-accent'
}

interface FieldWrapperProps {
  label: string
  htmlFor: string
  error?: string
  children: ReactNode
}

function FieldWrapper({ label, htmlFor, error, children }: FieldWrapperProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs tracking-wide text-muted uppercase">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export function TextField({ label, error, id, className = '', ...props }: TextFieldProps) {
  const fieldId = id ?? props.name
  return (
    <FieldWrapper label={label} htmlFor={fieldId as string} error={error}>
      <input
        id={fieldId}
        className={`${fieldBaseClasses} ${borderClasses(!!error)} ${className}`}
        {...props}
      />
    </FieldWrapper>
  )
}

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
}

export function TextAreaField({ label, error, id, className = '', ...props }: TextAreaFieldProps) {
  const fieldId = id ?? props.name
  return (
    <FieldWrapper label={label} htmlFor={fieldId as string} error={error}>
      <textarea
        id={fieldId}
        rows={3}
        className={`${fieldBaseClasses} resize-none ${borderClasses(!!error)} ${className}`}
        {...props}
      />
    </FieldWrapper>
  )
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  children: ReactNode
}

export function SelectField({ label, error, id, className = '', children, ...props }: SelectFieldProps) {
  const fieldId = id ?? props.name
  return (
    <FieldWrapper label={label} htmlFor={fieldId as string} error={error}>
      <select
        id={fieldId}
        className={`${fieldBaseClasses} ${borderClasses(!!error)} ${className}`}
        {...props}
      >
        {children}
      </select>
    </FieldWrapper>
  )
}
