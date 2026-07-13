import type { MenuItem } from '../menu/types'
import type { MenuSelection } from './validation/schemas'

export interface PricingResult {
  totalPeople: number
  ricesPrice: number
  extrasPrice: number
  totalPrice: number
}

/** Cálculo de precio en cliente: solo para UX (estimatedPrice). El servidor
 * recalcula final_price de forma independiente en create_order()/triggers,
 * que es la fuente de verdad — ver Fase 2. */
export function calculatePricing(selection: MenuSelection, menuItems: MenuItem[]): PricingResult {
  const priceById = new Map(menuItems.map((item) => [item.id, item.price]))

  let totalPeople = 0
  let ricesPrice = 0
  for (const rice of selection.rices) {
    const price = priceById.get(rice.menuItemId) ?? 0
    totalPeople += rice.people
    ricesPrice += price * rice.people
  }

  let extrasPrice = 0
  for (const extra of selection.extras) {
    const price = priceById.get(extra.menuItemId) ?? 0
    extrasPrice += price * extra.quantity
  }

  return {
    totalPeople,
    ricesPrice,
    extrasPrice,
    totalPrice: ricesPrice + extrasPrice,
  }
}

export function minPeopleForZone(zone: 'local' | 'extended', localMin: number, extendedMin: number): number {
  return zone === 'local' ? localMin : extendedMin
}

export function meetsMinimumPeople(
  totalPeople: number,
  zone: 'local' | 'extended',
  localMin: number,
  extendedMin: number,
): boolean {
  return totalPeople >= minPeopleForZone(zone, localMin, extendedMin)
}
