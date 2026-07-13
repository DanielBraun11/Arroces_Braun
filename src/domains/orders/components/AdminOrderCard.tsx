import type { Order, OrderStatus } from '../types'
import { formatPrice } from '../../../lib/utils'

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmado',
  completed: 'Completado',
  cancelled: 'Cancelado',
}

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'confirmed',
  confirmed: 'completed',
}

interface Props {
  order: Order
  onChangeStatus: (status: OrderStatus) => void
  isUpdating: boolean
}

export function AdminOrderCard({ order, onChangeStatus, isUpdating }: Props) {
  const nextStatus = NEXT_STATUS[order.status]

  return (
    <article className="border-b border-accent/10 py-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-foreground">{order.customerName}</h3>
          <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted">
            <a href={`tel:${order.customerPhone}`} className="hover:text-accent">
              {order.customerPhone}
            </a>
            <a href={`mailto:${order.customerEmail}`} className="hover:text-accent">
              {order.customerEmail}
            </a>
          </div>
        </div>
        <span className="text-xs tracking-wide text-accent uppercase">{STATUS_LABELS[order.status]}</span>
      </div>

      <div className="mt-3 text-sm text-muted">
        <p>
          {order.deliveryDate} · {order.deliveryTime} · {order.deliveryMode === 'delivery' ? 'A domicilio' : 'Cocinado in situ'}
        </p>
        <p>
          {order.address}, {order.locality} ({order.postalCode}) · Zona {order.zone === 'local' ? 'local' : 'extendida'}
        </p>
      </div>

      <ul className="mt-3 flex flex-col gap-1 text-sm text-foreground">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between">
            <span>
              {item.itemName} × {item.people ?? item.quantity}
            </span>
            <span className="text-accent">{formatPrice(item.unitPrice * (item.people ?? item.quantity ?? 1))}</span>
          </li>
        ))}
      </ul>

      {order.notes && <p className="mt-3 text-xs text-muted">Notas: {order.notes}</p>}

      <div className="mt-4 flex items-center justify-between">
        <span className="font-medium text-foreground">{formatPrice(order.finalPrice)}</span>
        <div className="flex gap-3">
          {nextStatus && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onChangeStatus(nextStatus)}
              className="border border-accent/40 px-3 py-1 text-xs text-accent hover:bg-accent hover:text-background disabled:opacity-40"
            >
              Marcar {STATUS_LABELS[nextStatus].toLowerCase()}
            </button>
          )}
          {order.status !== 'cancelled' && order.status !== 'completed' && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onChangeStatus('cancelled')}
              className="text-xs text-destructive hover:underline disabled:opacity-40"
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
