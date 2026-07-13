import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

const linkClasses =
  'border-b border-accent/40 pb-0.5 text-sm tracking-wide text-foreground transition-colors duration-300 hover:border-accent hover:text-accent'

const outlineClasses =
  'border border-accent px-8 py-3 text-sm tracking-wide text-accent transition-colors duration-300 hover:bg-accent hover:text-background'

type Variant = 'link' | 'outline'

const classesByVariant: Record<Variant, string> = {
  link: linkClasses,
  outline: outlineClasses,
}

interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant
  children: ReactNode
}

export function LinkButton({ variant = 'link', className = '', children, ...props }: LinkButtonProps) {
  return (
    <a className={`${classesByVariant[variant]} ${className}`} {...props}>
      {children}
    </a>
  )
}

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  children: ReactNode
}

export function Button({ variant = 'outline', className = '', children, ...props }: ActionButtonProps) {
  return (
    <button className={`${classesByVariant[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}
