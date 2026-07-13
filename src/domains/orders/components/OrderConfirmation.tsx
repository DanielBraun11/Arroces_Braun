import { Link } from 'react-router-dom'
import { Kicker } from '../../../components/ui/Kicker'

export function OrderConfirmation() {
  return (
    <div className="flex flex-col items-start gap-6">
      <Kicker>Pedido recibido</Kicker>
      <h2 className="font-serif text-4xl font-light text-foreground md:text-5xl">
        ¡Gracias por tu pedido!
      </h2>
      <p className="max-w-md text-sm text-muted">
        Hemos recibido tu pedido correctamente. El chef confirmará la disponibilidad en las próximas
        horas por teléfono o email. Te recomendamos revisar tu bandeja de entrada.
      </p>
      <Link to="/" className="border-b border-accent/40 pb-0.5 text-sm text-accent">
        Volver al inicio
      </Link>
    </div>
  )
}
