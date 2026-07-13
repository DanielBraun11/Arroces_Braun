export interface OrderEmailItem {
  itemName: string
  unitPrice: number
  people: number | null
  quantity: number | null
}

export interface OrderEmailData {
  customerName: string
  customerPhone: string
  customerEmail: string
  address: string
  locality: string
  postalCode: string
  deliveryMode: 'delivery' | 'onsite'
  deliveryDate: string
  deliveryTime: string
  notes: string | null
  finalPrice: number
  items: OrderEmailItem[]
  ownerPhone: string
}

export function formatEuros(value: number): string {
  return `${value.toFixed(2).replace('.', ',')} €`
}
