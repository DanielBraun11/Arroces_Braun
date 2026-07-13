export type OrderStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'
export type OrderZone = 'local' | 'extended'
export type OrderDeliveryMode = 'delivery' | 'onsite'

export interface OrderItem {
  id: string
  menuItemId: string
  itemName: string
  unitPrice: number
  category: 'rice' | 'extra'
  people: number | null
  quantity: number | null
}

export interface Order {
  id: string
  customerName: string
  customerPhone: string
  customerEmail: string
  address: string
  locality: string
  postalCode: string
  zone: OrderZone
  deliveryMode: OrderDeliveryMode
  totalPeople: number
  estimatedPrice: number | null
  finalPrice: number
  deliveryDate: string
  deliveryTime: string
  notes: string | null
  status: OrderStatus
  createdAt: string
  items: OrderItem[]
}
