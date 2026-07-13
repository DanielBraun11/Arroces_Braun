import { useState, type FormEvent } from 'react'
import { useAdminSiteContent } from '../../domains/site-content/hooks/useAdminSiteContent'
import { AutoSaveField } from '../../domains/site-content/components/AutoSaveField'
import {
  useAdminDeliverySlots,
  useCreateDeliverySlot,
  useDeleteDeliverySlot,
  useToggleDeliverySlotActive,
} from '../../domains/delivery/hooks/useAdminDeliverySlots'
import { TextField } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'

export function AdminContent() {
  const { data: entries, isLoading } = useAdminSiteContent()
  const { data: slots } = useAdminDeliverySlots()
  const createSlot = useCreateDeliverySlot()
  const toggleSlot = useToggleDeliverySlotActive()
  const deleteSlot = useDeleteDeliverySlot()
  const [newSlotTime, setNewSlotTime] = useState('')

  function handleAddSlot(event: FormEvent) {
    event.preventDefault()
    if (!newSlotTime) return
    const nextOrder = (slots?.length ?? 0) + 1
    createSlot.mutate({ time: newSlotTime, displayOrder: nextOrder }, { onSuccess: () => setNewSlotTime('') })
  }

  return (
    <div className="flex flex-col gap-16">
      <div>
        <h2 className="font-serif text-2xl font-light text-foreground">Contenido del sitio</h2>
        {isLoading && <p className="mt-4 text-sm text-muted">Cargando…</p>}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {entries?.map((entry) => (
            <AutoSaveField key={entry.key} fieldKey={entry.key} label={entry.label} initialValue={entry.value} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-serif text-2xl font-light text-foreground">Franjas horarias</h2>

        <form onSubmit={handleAddSlot} className="mt-6 flex items-end gap-4">
          <TextField
            label="Nueva franja"
            name="newSlotTime"
            type="time"
            value={newSlotTime}
            onChange={(e) => setNewSlotTime(e.target.value)}
          />
          <Button type="submit" disabled={createSlot.isPending || !newSlotTime} className="disabled:opacity-40">
            Añadir
          </Button>
        </form>

        <div className="mt-6 flex flex-col gap-2">
          {slots?.map((slot) => (
            <div key={slot.id} className="flex items-center justify-between border-b border-accent/10 py-2 text-sm">
              <span className={slot.isActive ? 'text-foreground' : 'text-muted line-through'}>{slot.time}</span>
              <div className="flex gap-4 text-xs">
                <button
                  type="button"
                  onClick={() => toggleSlot.mutate({ id: slot.id, isActive: !slot.isActive })}
                  className="text-muted hover:text-accent"
                >
                  {slot.isActive ? 'Desactivar' : 'Activar'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`¿Eliminar la franja ${slot.time}?`)) deleteSlot.mutate(slot.id)
                  }}
                  className="text-destructive hover:underline"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
