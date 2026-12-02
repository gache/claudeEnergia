import { describe, it, expect } from 'vitest'
import { calcularKPI } from '@/lib/data'
import { compararAños, formatearVariacion, variacionConFlecha } from '@/lib/comparativa'

const k = (mes: number, año: number, hc: number, hp: number) => calcularKPI({ mes, año, hc, hp })

describe('compararAños', () => {
  it('builds one row per month of the compared year with per-month variations', () => {
    const { filas } = compararAños([k(1, 2025, 100, 100)], [k(1, 2026, 90, 120), k(2, 2026, 50, 50)])
    expect(filas).toHaveLength(2)
    expect(filas[0]).toMatchObject({ mes: 1, total1: 200, total2: 210, varTotal: 5, varHC: -10, varHP: 20 })
    expect(filas[1]).toMatchObject({ mes: 2, total1: 0, varTotal: null, varHC: null, varHP: null, varCosto: null })
  })

  it('returns no summary when no month has data in both years', () => {
    expect(compararAños([], [k(1, 2026, 1, 1)]).resumen).toBeNull()
  })

  it('summarises only the months present in both years', () => {
    const { resumen } = compararAños(
      [k(1, 2025, 100, 100), k(2, 2025, 100, 100)],
      [k(1, 2026, 90, 90), k(2, 2026, 110, 110), k(3, 2026, 500, 500)],
    )
    expect(resumen).toMatchObject({
      meses: 2,
      varTotal: 0,
      total1: 400,
      total2: 400,
      mejorMes: { mes: 1, v: -10 },
      peorMes: { mes: 2, v: 10 },
    })
    expect(resumen!.ahorro).toBeCloseTo(resumen!.costo1 - resumen!.costo2)
  })
})

describe('compararAños con un mes en curso', () => {
  const base = [k(1, 2025, 100, 100), k(2, 2025, 100, 100), k(3, 2025, 100, 100)]
  const comparado = [k(1, 2026, 110, 110), k(2, 2026, 90, 90), k(3, 2026, 5, 5)] // marzo acaba de empezar
  const hoy = { año: 2026, mes: 3 }

  it('flags the open month in its row, and only that one', () => {
    const { filas } = compararAños(base, comparado, hoy)
    expect(filas.map(f => f.parcial)).toEqual([false, false, true])
  })

  it('leaves the open month out of the summary: averages, totals, savings and best/worst month', () => {
    const { resumen } = compararAños(base, comparado, hoy)
    expect(resumen).toMatchObject({ meses: 2, varTotal: 0, total1: 400, total2: 400, mejorMes: { mes: 2, v: -10 }, peorMes: { mes: 1, v: 10 } })
  })

  it('without "hoy" every month counts, as before', () => {
    expect(compararAños(base, comparado).resumen!.meses).toBe(3)
  })

  it('a past year has no open month', () => {
    const { filas } = compararAños(base, comparado, { año: 2027, mes: 3 })
    expect(filas.every(f => !f.parcial)).toBe(true)
  })
})

describe('formatearVariacion', () => {
  it('signs increases and decreases correctly', () => {
    expect(formatearVariacion(3.21)).toBe('+3,2%')
    expect(formatearVariacion(-3.21)).toBe('-3,2%')
    expect(formatearVariacion(0)).toBe('0,0%')
  })
})

describe('variacionConFlecha', () => {
  it('puts an arrow in front of the signed percentage', () => {
    expect(variacionConFlecha(3.21)).toBe('▲ +3,2%')
    expect(variacionConFlecha(-4)).toBe('▼ -4,0%')
    expect(variacionConFlecha(0)).toBe('▬ 0,0%')
  })
})
