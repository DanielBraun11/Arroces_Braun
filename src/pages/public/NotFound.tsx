import { Link } from 'react-router-dom'
import { useSeo } from '../../lib/useSeo'
import { Kicker } from '../../components/ui/Kicker'

export function NotFound() {
  useSeo({
    title: 'Página no encontrada — Arroces Braun',
    description: 'La página que buscas no existe.',
  })

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <Kicker>Error 404</Kicker>
      <h1 className="font-serif text-4xl font-light text-foreground">Página no encontrada</h1>
      <p className="text-sm text-muted">La página que buscas no existe o se ha movido.</p>
      <Link to="/" className="mt-4 border-b border-accent/40 pb-0.5 text-sm text-accent">
        Volver al inicio
      </Link>
    </main>
  )
}
