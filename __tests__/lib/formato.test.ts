import { describe, it, expect } from 'vitest'
import { conSigno, flecha, euros, eurosConSigno, kwhTexto, numero, tarifaTexto, porcentaje } from '@/lib/formato'

describe('conSigno', () => {
  it('prefixes a plus sign to positives; negatives keep their minus', () => {
    expect(conSigno(3.214, 1)).toBe('+3,2')
    expect(conSigno(-3.214, 1)).toBe('-3,2')
  })
  it('does not sign zero', () => {
    expect(conSigno(0, 2)).toBe('0,00')
  })
  it('rounds to the given decimals', () => {
    expect(conSigno(10, 3)).toBe('+10,000')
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

describe('flecha', () => {
  it('points up when it rose, down when it fell, flat when unchanged', () => {
    expect(flecha(3)).toBe('▲')
    expect(flecha(-0.1)).toBe('▼')
    expect(flecha(0)).toBe('▬')
  })
})

describe('numero y derivados (es-ES)', () => {
  it('numero: fixed decimals, comma and thousands dot', () => {
    expect(numero(1262.138, 2)).toBe('1.262,14')
    expect(numero(0, 3)).toBe('0,000')
    expect(numero(-1234.5, 1)).toBe('-1.234,5')
  })

  it('tarifaTexto: five decimals, as the tariffs are quoted', () => {
    expect(tarifaTexto(0.19008)).toBe('0,19008')
  })

  it('porcentaje: one decimal by default, no space before the sign', () => {
    expect(porcentaje(57.14)).toBe('57,1%')
    expect(porcentaje(65, 0)).toBe('65%')
  })
})
