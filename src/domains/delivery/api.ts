import { supabase } from '../../lib/supabase/client'
import type { AdminDeliverySlot, DeliverySlot } from './types'

// Postgres/PostgREST serializa columnas `time` como "HH:MM:SS". Se normaliza
// aquí a "HH:MM" para que el resto de la app (comparaciones, <input type=time>,
// envío a create_order) trabaje con un único formato consistente.
function normalizeTime(value: string): string {
  return value.slice(0, 5)
}

export async function fetchActiveDeliverySlots(): Promise<DeliverySlot[]> {
  const { data, error } = await supabase
    .from('delivery_slots')
    .select('id, time, display_order')
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) throw error

  return data.map((row) => ({
    id: row.id,
    time: normalizeTime(row.time),
    displayOrder: row.display_order,
  }))
}

export async function fetchSlotAvailability(deliveryDate: string): Promise<Record<string, number>> {
  const { data, error } = await supabase.rpc('slot_availability', { _delivery_date: deliveryDate })

  if (error) throw error

  return Object.fromEntries(
    (data as { delivery_time: string; active_orders_count: number }[]).map((row) => [
      normalizeTime(row.delivery_time),
      row.active_orders_count,
    ]),
  )
}

/** Incluye franjas desactivadas — solo para el panel admin. */
export async function fetchAllDeliverySlots(): Promise<AdminDeliverySlot[]> {
  const { data, error } = await supabase
    .from('delivery_slots')
    .select('id, time, display_order, is_active')
    .order('display_order', { ascending: true })

  if (error) throw error

  return data.map((row) => ({
    id: row.id,
    time: normalizeTime(row.time),
    displayOrder: row.display_order,
    isActive: row.is_active,
  }))
}

export async function createDeliverySlot(time: string, displayOrder: number): Promise<void> {
  const { error } = await supabase.from('delivery_slots').insert({ time, display_order: displayOrder })
  if (error) throw error
}

export async function toggleDeliverySlotActive(id: string, isActive: boolean): Promise<void> {
  const { error } = await supabase.from('delivery_slots').update({ is_active: isActive }).eq('id', id)
  if (error) throw error
}

export async function deleteDeliverySlot(id: string): Promise<void> {
  const { error } = await supabase.from('delivery_slots').delete().eq('id', id)
  if (error) throw error
}
