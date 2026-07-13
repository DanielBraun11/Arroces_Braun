export interface DeliverySlot {
  id: string
  time: string
  displayOrder: number
}

export interface AdminDeliverySlot extends DeliverySlot {
  isActive: boolean
}

export type DeliveryMode = 'delivery' | 'onsite'
