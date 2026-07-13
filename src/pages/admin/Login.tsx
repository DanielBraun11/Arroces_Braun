import { useState, type FormEvent } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { signIn } from '../../domains/auth/api'
import { useAuth } from '../../domains/auth/hooks/useAuth'
import { TextField } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { Kicker } from '../../components/ui/Kicker'

export function Login() {
  const { user, isLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isLoading && user) {
    return <Navigate to="/admin" replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await signIn(email, password)
    } catch {
      setError('Email o contraseña incorrectos.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Kicker>Acceso equipo</Kicker>
        <h1 className="mt-2 font-serif text-3xl font-light text-foreground">Iniciar sesión</h1>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
          <TextField
            label="Email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TextField
            label="Contraseña"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="text-xs text-destructive">{error}</p>}
          <Button type="submit" disabled={isSubmitting} className="disabled:opacity-40">
            {isSubmitting ? 'Entrando…' : 'Entrar'}
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-between">
          <Link to="/" className="text-xs text-muted hover:text-accent">
            ← Volver al inicio
          </Link>
          <Link to="/reset-password" className="text-xs text-muted hover:text-accent">
            ¿Has olvidado tu contraseña?
          </Link>
        </div>
      </div>
    </main>
  )
}
