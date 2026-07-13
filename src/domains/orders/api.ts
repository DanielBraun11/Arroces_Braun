import { supabase } from '../../lib/supabase/client'
import type { CreateOrderInput } from './validation/schemas'
import type { Order, OrderStatus } from './types'

interface CreateOrderResult {
  orderId: string
  finalPrice: number
  zone: 'local' | 'extended'
}

export async function createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
  const { data, error } = await supabase.rpc('create_order', {
    p_customer_name: input.customerName,
    p_customer_phone: input.customerPhone,
    p_customer_email: input.customerEmail,
    p_address: input.address,
    p_locality: input.locality,
    p_postal_code: input.postalCode,
    p_delivery_mode: input.deliveryMode,
    p_delivery_date: input.deliveryDate,
    p_delivery_time: input.deliveryTime,
    p_notes: input.notes || null,
    p_gdpr_consent: input.gdprConsent,
    p_estimated_price: input.estimatedPrice,
    p_items: input.items.map((item) => ({
      menu_item_id: item.menuItemId,
      ...(item.people !== undefined ? { people: item.people } : {}),
      ...(item.quantity !== undefined ? { quantity: item.quantity } : {}),
    })),
  })

  if (error) throw error

  const row = (data as { order_id: string; final_price: number; zone: 'local' | 'extended' }[])[0]

  return { orderId: row.order_id, finalPrice: row.final_price, zone: row.zone }
}

interface OrderRow {
  id: string
  customer_name: string
  customer_phone: string
  customer_email: string
  address: string
  locality: string
  postal_code: string
  zone: 'local' | 'extended'
  delivery_mode: 'delivery' | 'onsite'
  total_people: number
  estimated_price: number | null
  final_price: number
  delivery_date: string
  delivery_time: string
  notes: string | null
  status: OrderStatus
  created_at: string
  order_items: {
    id: string
    menu_item_id: string
    item_name: string
    unit_price: number
    category: 'rice' | 'extra'
    people: number | null
    quantity: number | null
  }[]
}

function mapOrderRow(row: OrderRow): Order {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email,
    address: row.address,
    locality: row.locality,
    postalCode: row.postal_code,
    zone: row.zone,
    deliveryMode: row.delivery_mode,
    totalPeople: row.total_people,
    estimatedPrice: row.estimated_price,
    finalPrice: row.final_price,
    deliveryDate: row.delivery_date,
    deliveryTime: row.delivery_time.slice(0, 5),
    notes: row.notes,
    status: row.status,
    createdAt: row.created_at,
    items: row.order_items.map((item) => ({
      id: item.id,
      menuItemId: item.menu_item_id,
      itemName: item.item_name,
      unitPrice: item.unit_price,
      category: item.category,
      people: item.people,
      quantity: item.quantity,
    })),
  }
}

const ORDER_SELECT = `
  id, customer_name, customer_phone, customer_email, address, locality, postal_code,
  zone, delivery_mode, total_people, estimated_price, final_price, delivery_date,
  delivery_time, notes, status, created_at,
  order_items ( id, menu_item_id, item_name, unit_price, category, people, quantity )
`

export async function fetchOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select(ORDER_SELECT)
    .order('created_at', { ascending: false })

  if (error) throw error

  return (data as unknown as OrderRow[]).map(mapOrderRow)
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const { error } = await supabase.from('orders').update({ status }).eq('id', orderId)
  if (error) throw error
}
