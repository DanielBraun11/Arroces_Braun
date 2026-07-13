import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { requestPasswordReset, updatePassword } from '../../domains/auth/api'
import { useAuth } from '../../domains/auth/hooks/useAuth'
import { TextField } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { Kicker } from '../../components/ui/Kicker'

export function ResetPassword() {
  const { user } = useAuth()
  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [status, setStatus] = useState<'idle' | 'sent' | 'updated' | 'error'>('idle')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Si hay sesión activa (el usuario llegó desde el enlace de recuperación
  // del email, que autentica temporalmente), se pide la nueva contraseña.
  const isRecoverySession = !!user

  async function handleRequestReset(event: FormEvent) {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      await requestPasswordReset(email)
      setStatus('sent')
    } catch {
      setStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleUpdatePassword(event: FormEvent) {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      await updatePassword(newPassword)
      setStatus('updated')
    } catch {
      setStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Kicker>Acceso equipo</Kicker>
        <h1 className="mt-2 font-serif text-3xl font-light text-foreground">
          {isRecoverySession ? 'Nueva contraseña' : 'Recuperar contraseña'}
        </h1>

        {status === 'updated' ? (
          <div className="mt-8 flex flex-col gap-4">
            <p className="text-sm text-muted">Contraseña actualizada correctamente.</p>
            <Link to="/admin" className="text-sm text-accent">
              Ir al panel
            </Link>
          </div>
        ) : isRecoverySession ? (
          <form onSubmit={handleUpdatePassword} className="mt-8 flex flex-col gap-6">
            <TextField
              label="Nueva contraseña"
              name="newPassword"
              type="password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            {status === 'error' && (
              <p className="text-xs text-destructive">No se ha podido actualizar la contraseña.</p>
            )}
            <Button type="submit" disabled={isSubmitting} className="disabled:opacity-40">
              {isSubmitting ? 'Guardando…' : 'Guardar contraseña'}
            </Button>
          </form>
        ) : status === 'sent' ? (
          <p className="mt-8 text-sm text-muted">
            Si el email existe, te hemos enviado un enlace para restablecer la contraseña.
          </p>
        ) : (
          <form onSubmit={handleRequestReset} className="mt-8 flex flex-col gap-6">
            <TextField
              label="Email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {status === 'error' && (
              <p className="text-xs text-destructive">No se ha podido enviar el enlace.</p>
            )}
            <Button type="submit" disabled={isSubmitting} className="disabled:opacity-40">
              {isSubmitting ? 'Enviando…' : 'Enviar enlace'}
            </Button>
          </form>
        )}

        <Link to="/auth" className="mt-6 inline-block text-xs text-muted hover:text-accent">
          Volver al login
        </Link>
      </div>
    </main>
  )
}
