export type OrderZone = 'local' | 'extended'

// Copia en cliente de la tabla postal_code_zones (ver supabase/migrations/
// 20260713120400_postal_code_zones.sql) para resolver la zona al instante
// mientras el usuario escribe el CP en el Paso 1, sin round-trip a Supabase.
// La fuente de verdad real es resolve_order_zone() en servidor: create_order()
// recalcula la zona igualmente y nunca confía en la de aquí.
const POSTAL_CODE_ZONES: Record<string, OrderZone> = {
  '28400': 'local',
  '28409': 'local',
  '28430': 'local',
  '28410': 'extended',
  '28411': 'local',
  '28470': 'extended',
  '28460': 'extended',
  '28440': 'local',
  '28450': 'local',
  '28210': 'extended',
  '28250': 'extended',
  '28230': 'extended',
  '28220': 'extended',
  '28280': 'extended',
  '28290': 'extended',
}

/** CP no reconocido → 'extended' por defecto (se pide al usuario llamar para confirmar). */
export function resolveZone(postalCode: string): OrderZone {
  return POSTAL_CODE_ZONES[postalCode] ?? 'extended'
}

export function isKnownPostalCode(postalCode: string): boolean {
  return postalCode in POSTAL_CODE_ZONES
}
