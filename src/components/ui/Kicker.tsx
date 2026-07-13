import type { ReactNode } from 'react'

export function Kicker({ children }: { children: ReactNode }) {
  return (
    <span className="text-accent block text-xs font-medium tracking-[0.25em] uppercase">
      {children}
    </span>
  )
}
