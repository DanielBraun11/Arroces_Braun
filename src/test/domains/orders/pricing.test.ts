import { describe, expect, it } from 'vitest'
import { calculatePricing, meetsMinimumPeople } from '../../../domains/orders/pricing'
import type { MenuItem } from '../../../domains/menu/types'

const menuItems: MenuItem[] = [
  { id: 'rice-1', name: 'Paella', description: null, price: 15, category: 'rice', minPeople: 3, isActive: true, displayOrder: 1, imageUrl: null },
  { id: 'extra-1', name: 'Alioli', description: null, price: 2.5, category: 'extra', minPeople: null, isActive: true, displayOrder: 1, imageUrl: null },
]

describe('calculatePricing', () => {
  it('calcula personas y precio total combinando arroces y extras', () => {
    const result = calculatePricing(
      { rices: [{ menuItemId: 'rice-1', people: 4 }], extras: [{ menuItemId: 'extra-1', quantity: 2 }] },
      menuItems,
    )
    expect(result.totalPeople).toBe(4)
    expect(result.ricesPrice).toBe(60)
    expect(result.extrasPrice).toBe(5)
    expect(result.totalPrice).toBe(65)
  })

  it('devuelve ceros cuando no hay selección', () => {
    const result = calculatePricing({ rices: [], extras: [] }, menuItems)
    expect(result).toEqual({ totalPeople: 0, ricesPrice: 0, extrasPrice: 0, totalPrice: 0 })
  })
})

describe('meetsMinimumPeople', () => {
  it('exige el mínimo de zona local', () => {
    expect(meetsMinimumPeople(3, 'local', 4, 7)).toBe(false)
    expect(meetsMinimumPeople(4, 'local', 4, 7)).toBe(true)
  })

  it('exige el mínimo de zona extendida', () => {
    expect(meetsMinimumPeople(6, 'extended', 4, 7)).toBe(false)
    expect(meetsMinimumPeople(7, 'extended', 4, 7)).toBe(true)
  })
})
