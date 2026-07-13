import { useMemo } from 'react'
import { useMenuItems } from '../../menu/hooks/useMenuItems'
import { useSiteContent } from '../../../domains/site-content/hooks/useSiteContent'
import { useCreateOrder } from '../hooks/useCreateOrder'
import { calculatePricing } from '../pricing'
import { createOrderInputSchema } from '../validation/schemas'
import type { DeliveryDetails, MenuSelection, Schedule } from '../validation/schemas'
import { Button } from '../../../components/ui/Button'
import { formatPrice } from '../../../lib/utils'
import { analytics } from '../../../lib/analytics'

interface Props {
  deliveryDetails: DeliveryDetails
  menuSelection: MenuSelection
  schedule: Schedule
  onBack: () => void
  onSuccess: (orderId: string) => void
}

export function StepReview({ deliveryDetails, menuSelection, schedule, onBack, onSuccess }: Props) {
  const { data: items } = useMenuItems()
  const { data: content } = useSiteContent()
  const createOrderMutation = useCreateOrder()

  const pricing = useMemo(() => calculatePricing(menuSelection, items ?? []), [menuSelection, items])
  const itemsById = new Map((items ?? []).map((item) => [item.id, item]))

  function handleConfirm() {
    const payload = createOrderInputSchema.safeParse({
      ...deliveryDetails,
      notes: deliveryDetails.notes || null,
      ...schedule,
      items: [
        ...menuSelection.rices.map((r) => ({ menuItemId: r.menuItemId, people: r.people })),
        ...menuSelection.extras.map((e) => ({ menuItemId: e.menuItemId, quantity: e.quantity })),
      ],
      estimatedPrice: pricing.totalPrice,
    })

    if (!payload.success) return

    createOrderMutation.mutate(payload.data, {
      onSuccess: (result) => {
        analytics.orderSubmitted({
          value: result.finalPrice,
          currency: 'EUR',
          people: pricing.totalPeople,
          zone: result.zone,
        })
        onSuccess(result.orderId)
      },
    })
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 text-sm">
        <h3 className="text-xs tracking-wide text-muted uppercase">Tu pedido</h3>
        {menuSelection.rices.map((r) => {
          const item = itemsById.get(r.menuItemId)
          if (!item) return null
          return (
            <div key={r.menuItemId} className="flex justify-between">
              <span>
                {item.name} × {r.people} pers.
              </span>
              <span className="text-accent">{formatPrice(item.price * r.people)}</span>
            </div>
          )
        })}
        {menuSelection.extras.map((e) => {
          const item = itemsById.get(e.menuItemId)
          if (!item) return null
          return (
            <div key={e.menuItemId} className="flex justify-between">
              <span>
                {item.name} × {e.quantity}
              </span>
              <span className="text-accent">{formatPrice(item.price * e.quantity)}</span>
            </div>
          )
        })}
        <div className="mt-2 flex justify-between border-t border-accent/10 pt-2 font-medium text-foreground">
          <span>Total estimado</span>
          <span className="text-accent">{formatPrice(pricing.totalPrice)}</span>
        </div>
      </div>

      <div className="flex flex-col gap-1 text-sm text-muted">
        <h3 className="text-xs tracking-wide uppercase">Entrega</h3>
        <p>{deliveryDetails.customerName}</p>
        <p>
          {deliveryDetails.address}, {deliveryDetails.locality} ({deliveryDetails.postalCode})
        </p>
        <p>{deliveryDetails.deliveryMode === 'delivery' ? 'A domicilio' : 'Cocinado in situ'}</p>
        <p>
          {schedule.deliveryDate} a las {schedule.deliveryTime}
        </p>
        {deliveryDetails.notes && <p>Notas: {deliveryDetails.notes}</p>}
      </div>

      <div className="border-t border-accent/10 pt-6 text-sm text-muted">
        <p>
          Pago mediante Bizum al {content?.['contact.phone'] ?? 'teléfono del negocio'} o efectivo en la
          entrega. No se realiza ningún cargo hasta la confirmación del pedido.
        </p>
      </div>

      {createOrderMutation.isError && (
        <p className="text-sm text-destructive">
          No hemos podido enviar tu pedido. Inténtalo de nuevo o llámanos directamente.
        </p>
      )}

      <div className="mt-2 flex items-center gap-6">
        <button
          type="button"
          onClick={onBack}
          disabled={createOrderMutation.isPending}
          className="text-sm text-muted hover:text-accent disabled:opacity-40"
        >
          Volver
        </button>
        <Button
          type="button"
          onClick={handleConfirm}
          disabled={createOrderMutation.isPending}
          className="disabled:opacity-40"
        >
          {createOrderMutation.isPending ? 'Enviando…' : 'Enviar pedido'}
        </Button>
      </div>
    </div>
  )
}
