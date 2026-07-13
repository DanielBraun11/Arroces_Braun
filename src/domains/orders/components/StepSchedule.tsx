import { useState } from 'react'
import { useDeliverySlots, useSlotAvailability } from '../../delivery/hooks/useDeliverySlots'
import type { Schedule } from '../validation/schemas'
import { Button } from '../../../components/ui/Button'

interface Props {
  initialValues: Partial<Schedule>
  onSubmit: (values: Schedule) => void
  onBack: () => void
}

const MAX_ORDERS_PER_SLOT = 3

function minSelectableDate(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().slice(0, 10)
}

function isSunday(dateStr: string): boolean {
  return new Date(`${dateStr}T00:00:00`).getDay() === 0
}

export function StepSchedule({ initialValues, onSubmit, onBack }: Props) {
  const [deliveryDate, setDeliveryDate] = useState(initialValues.deliveryDate ?? '')
  const [deliveryTime, setDeliveryTime] = useState(initialValues.deliveryTime ?? '')
  const [gdprConsent, setGdprConsent] = useState(initialValues.gdprConsent ?? false)
  const [dateError, setDateError] = useState<string | null>(null)

  const { data: slots } = useDeliverySlots()
  const { data: availability } = useSlotAvailability(deliveryDate || null)

  function handleDateChange(value: string) {
    if (isSunday(value)) {
      setDateError('No realizamos entregas los domingos')
      setDeliveryDate('')
      setDeliveryTime('')
      return
    }
    setDateError(null)
    setDeliveryDate(value)
    setDeliveryTime('')
  }

  function handleSubmit() {
    if (!deliveryDate || !deliveryTime || !gdprConsent) return
    onSubmit({ deliveryDate, deliveryTime, gdprConsent: true })
  }

  const canSubmit = deliveryDate !== '' && deliveryTime !== '' && gdprConsent

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="deliveryDate" className="text-xs tracking-wide text-muted uppercase">
          Fecha de entrega
        </label>
        <input
          id="deliveryDate"
          type="date"
          min={minSelectableDate()}
          value={deliveryDate}
          onChange={(e) => handleDateChange(e.target.value)}
          className="border-0 border-b border-accent/30 bg-transparent py-2 text-foreground outline-none focus:border-accent"
        />
        {dateError && <p className="text-xs text-destructive">{dateError}</p>}
      </div>

      {deliveryDate && (
        <div className="flex flex-col gap-3">
          <span className="text-xs tracking-wide text-muted uppercase">Franja horaria</span>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {slots?.map((slot) => {
              const count = availability?.[slot.time] ?? 0
              const isFull = count >= MAX_ORDERS_PER_SLOT
              const isSelected = deliveryTime === slot.time
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={isFull}
                  onClick={() => setDeliveryTime(slot.time)}
                  className={`border px-2 py-2 text-sm transition-colors duration-300 ${
                    isFull
                      ? 'cursor-not-allowed border-muted/20 text-muted line-through'
                      : isSelected
                        ? 'border-accent bg-accent text-background'
                        : 'border-accent/30 text-foreground hover:border-accent'
                  }`}
                >
                  {slot.time}
                </button>
              )
            })}
          </div>
        </div>
      )}

      <label className="flex items-start gap-3 text-sm text-muted">
        <input
          type="checkbox"
          checked={gdprConsent}
          onChange={(e) => setGdprConsent(e.target.checked)}
          className="mt-1 accent-accent"
          required
        />
        <span>
          Acepto la{' '}
          <a href="/privacidad" className="text-accent underline">
            política de privacidad
          </a>{' '}
          y el tratamiento de mis datos para gestionar este pedido.
        </span>
      </label>

      <div className="mt-2 flex items-center gap-6">
        <button type="button" onClick={onBack} className="text-sm text-muted hover:text-accent">
          Volver
        </button>
        <Button type="button" onClick={handleSubmit} disabled={!canSubmit} className="disabled:opacity-40">
          Siguiente
        </Button>
      </div>
    </div>
  )
}
