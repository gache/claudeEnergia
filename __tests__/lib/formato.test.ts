import { describe, it, expect } from 'vitest'
import { conSigno, euros, eurosConSigno, kwhTexto } from '@/lib/formato'

describe('conSigno', () => {
  it('prefixes a plus sign to positives; negatives keep their minus', () => {
    expect(conSigno(3.214, 1)).toBe('+3.2')
    expect(conSigno(-3.214, 1)).toBe('-3.2')
  })
  it('does not sign zero', () => {
    expect(conSigno(0, 2)).toBe('0.00')
  })
  it('rounds to the given decimals', () => {
    expect(conSigno(10, 3)).toBe('+10.000')
    expect(conSigno(7.6, 0)).toBe('+8')
  })
})

describe('es-ES number formats', () => {
  it('euros: two decimals, comma, thousands dot', () => {
    expect(euros(1263.419)).toBe('1.263,42 €')
    expect(euros(0.5)).toBe('0,50 €')
    expect(euros(-262.5244)).toBe('-262,52 €')
  })

  it('eurosConSigno: explicit + for gains, none for zero', () => {
    expect(eurosConSigno(560.19)).toBe('+560,19 €')
    expect(eurosConSigno(-4.2)).toBe('-4,20 €')
    expect(eurosConSigno(0)).toBe('0,00 €')
  })

  it('kwhTexto: up to two decimals, no trailing zeros', () => {
    expect(kwhTexto(6646.775)).toBe('6.646,78 kWh')
    expect(kwhTexto(120)).toBe('120 kWh')
    expect(kwhTexto(39.7)).toBe('39,7 kWh')
  })
})
