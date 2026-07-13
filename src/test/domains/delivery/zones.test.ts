import { describe, expect, it } from 'vitest'
import { isKnownPostalCode, resolveZone } from '../../../domains/delivery/zones'

describe('resolveZone', () => {
  it('devuelve local para un CP conocido de zona local', () => {
    expect(resolveZone('28400')).toBe('local')
  })

  it('devuelve extended para un CP conocido de zona extendida', () => {
    expect(resolveZone('28220')).toBe('extended')
  })

  it('devuelve extended por defecto para un CP desconocido', () => {
    expect(resolveZone('99999')).toBe('extended')
  })
})

describe('isKnownPostalCode', () => {
  it('reconoce un CP presente en la tabla', () => {
    expect(isKnownPostalCode('28400')).toBe(true)
  })

  it('no reconoce un CP ausente de la tabla', () => {
    expect(isKnownPostalCode('99999')).toBe(false)
  })
})
