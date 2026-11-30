import { describe, it, expect } from 'vitest'
import { leerKwh, estadoGuardado } from '@/lib/registro'

describe('leerKwh', () => {
  it.each([
    ['', 0, false],
    ['120.5', 120.5, false],
    ['0', 0, false],
    ['-5', -5, true],
    ['1e999', Infinity, true],
  ])('"%s" → %s (inválido: %s)', (texto, kwh, invalido) => {
    expect(leerKwh(texto)).toEqual({ kwh, invalido })
  })
})

describe('estadoGuardado', () => {
  const ok = { kwh: 10, invalido: false }
  const cero = { kwh: 0, invalido: false }
  const malo = { kwh: -1, invalido: true }

  it('is "guardado" right after saving, whatever the inputs', () => {
    expect(estadoGuardado(cero, cero, true)).toBe('guardado')
  })
  it('is "error" when any field is invalid', () => {
    expect(estadoGuardado(malo, ok, false)).toBe('error')
    expect(estadoGuardado(ok, malo, false)).toBe('error')
  })
  it('is "listo" when at least one band has consumption', () => {
    expect(estadoGuardado(cero, ok, false)).toBe('listo')
  })
  it('is "vacio" when both bands are zero', () => {
    expect(estadoGuardado(cero, cero, false)).toBe('vacio')
  })
})
