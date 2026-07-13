export type MenuCategory = 'rice' | 'extra'

export interface MenuItem {
  id: string
  name: string
  description: string | null
  price: number
  category: MenuCategory
  minPeople: number | null
  isActive: boolean
  displayOrder: number
  imageUrl: string | null
}
