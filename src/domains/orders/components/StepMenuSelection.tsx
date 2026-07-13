import { useMemo, useState } from 'react'
import { useMenuItems } from '../../menu/hooks/useMenuItems'
import { useSiteContent } from '../../../domains/site-content/hooks/useSiteContent'
import { calculatePricing, meetsMinimumPeople } from '../pricing'
import type { MenuSelection } from '../validation/schemas'
import type { OrderZone } from '../../delivery/zones'
import { Button } from '../../../components/ui/Button'
import { formatPrice } from '../../../lib/utils'

interface Props {
  zone: OrderZone
  initialValues: MenuSelection
  onSubmit: (selection: MenuSelection, estimatedPrice: number) => void
  onBack: () => void
}

export function StepMenuSelection({ zone, initialValues, onSubmit, onBack }: Props) {
  const { data: items, isLoading } = useMenuItems()
  const { data: content } = useSiteContent()
  const [selection, setSelection] = useState<MenuSelection>(initialValues)

  const localMin = Number(content?.['zones.local_min_people'] ?? 4)
  const extendedMin = Number(content?.['zones.extended_min_people'] ?? 7)
  const requiredMin = zone === 'local' ? localMin : extendedMin

  const rices = items?.filter((item) => item.category === 'rice') ?? []
  const extras = items?.filter((item) => item.category === 'extra') ?? []

  const pricing = useMemo(() => calculatePricing(selection, items ?? []), [selection, items])
  const meetsMinimum = meetsMinimumPeople(pricing.totalPeople, zone, localMin, extendedMin)

  function riceMinPeople(menuItemId: string): number {
    return rices.find((r) => r.id === menuItemId)?.minPeople ?? 1
  }

  function togglePrice(menuItemId: string) {
    setSelection((prev) => {
      const exists = prev.rices.some((r) => r.menuItemId === menuItemId)
      if (exists) {
        return { ...prev, rices: prev.rices.filter((r) => r.menuItemId !== menuItemId) }
      }
      return { ...prev, rices: [...prev.rices, { menuItemId, people: riceMinPeople(menuItemId) }] }
    })
  }

  function adjustRicePeople(menuItemId: string, delta: number) {
    setSelection((prev) => ({
      ...prev,
      rices: prev.rices.map((r) =>
        r.menuItemId === menuItemId
          ? { ...r, people: Math.max(riceMinPeople(menuItemId), r.people + delta) }
          : r,
      ),
    }))
  }

  function adjustExtraQuantity(menuItemId: string, delta: number) {
    setSelection((prev) => {
      const existing = prev.extras.find((e) => e.menuItemId === menuItemId)
      const nextQuantity = Math.max(0, (existing?.quantity ?? 0) + delta)

      if (nextQuantity === 0) {
        return { ...prev, extras: prev.extras.filter((e) => e.menuItemId !== menuItemId) }
      }
      if (existing) {
        return {
          ...prev,
          extras: prev.extras.map((e) =>
            e.menuItemId === menuItemId ? { ...e, quantity: nextQuantity } : e,
          ),
        }
      }
      return { ...prev, extras: [...prev.extras, { menuItemId, quantity: nextQuantity }] }
    })
  }

  function handleSubmit() {
    if (!meetsMinimum || selection.rices.length === 0) return
    onSubmit(selection, pricing.totalPrice)
  }

  if (isLoading) return <p className="text-sm text-muted">Cargando la carta…</p>

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        {rices.map((item) => {
          const selected = selection.rices.find((r) => r.menuItemId === item.id)
          return (
            <div key={item.id} className="flex items-center justify-between border-b border-accent/10 pb-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={!!selected}
                  onChange={() => togglePrice(item.id)}
                  className="accent-accent"
                />
                <span>
                  {item.name} <span className="text-accent">{formatPrice(item.price)}/pers.</span>
                </span>
              </label>
              {selected && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => adjustRicePeople(item.id, -1)}
                    className="h-7 w-7 border border-accent/30 text-accent"
                    aria-label={`Quitar persona a ${item.name}`}
                  >
                    −
                  </button>
                  <span className="w-6 text-center">{selected.people}</span>
                  <button
                    type="button"
                    onClick={() => adjustRicePeople(item.id, 1)}
                    className="h-7 w-7 border border-accent/30 text-accent"
                    aria-label={`Añadir persona a ${item.name}`}
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {extras.length > 0 && (
        <div className="flex flex-col gap-4">
          <h3 className="text-xs tracking-wide text-muted uppercase">Extras</h3>
          {extras.map((extra) => {
            const selected = selection.extras.find((e) => e.menuItemId === extra.id)
            return (
              <div key={extra.id} className="flex items-center justify-between border-b border-accent/10 pb-3 text-sm">
                <span>
                  {extra.name} <span className="text-accent">{formatPrice(extra.price)}</span>
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => adjustExtraQuantity(extra.id, -1)}
                    className="h-7 w-7 border border-accent/30 text-accent"
                    aria-label={`Quitar ${extra.name}`}
                  >
                    −
                  </button>
                  <span className="w-6 text-center">{selected?.quantity ?? 0}</span>
                  <button
                    type="button"
                    onClick={() => adjustExtraQuantity(extra.id, 1)}
                    className="h-7 w-7 border border-accent/30 text-accent"
                    aria-label={`Añadir ${extra.name}`}
                  >
                    +
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="border-t border-accent/10 pt-6 text-sm">
        <div className="flex justify-between text-muted">
          <span>Total personas</span>
          <span>{pricing.totalPeople}</span>
        </div>
        <div className="mt-1 flex justify-between font-medium text-foreground">
          <span>Total estimado</span>
          <span className="text-accent">{formatPrice(pricing.totalPrice)}</span>
        </div>
        {!meetsMinimum && (
          <p className="mt-3 text-xs text-destructive">
            El pedido no alcanza el mínimo de {requiredMin} personas para tu zona.
          </p>
        )}
      </div>

      <div className="mt-2 flex items-center gap-6">
        <button type="button" onClick={onBack} className="text-sm text-muted hover:text-accent">
          Volver
        </button>
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={!meetsMinimum || selection.rices.length === 0}
          className="disabled:opacity-40"
        >
          Siguiente
        </Button>
      </div>
    </div>
  )
}
