import { describe, it, expect } from 'vitest'
import { calcularKPI } from '@/lib/data'
import { resumenPeriodo } from '@/lib/dashboard'

const k = (mes: number, año: number, hc: number, hp: number) => calcularKPI({ mes, año, hc, hp })
const año = [k(1, 2026, 100, 100), k(2, 2026, 50, 150), k(3, 2026, 999, 999)]
const anterior = [k(1, 2025, 100, 200), k(2, 2025, 100, 100)]

describe('resumenPeriodo', () => {
  it('"mes" shows the selected month against the same month last year', () => {
    const r = resumenPeriodo({ modo: 'mes', mes: 2, año, anterior })!
    expect(r.actual).toMatchObject({ hc: 50, hp: 150 })
    expect(r.previo).toMatchObject({ hc: 100, hp: 100 })
  })

  it('"acum" sums January up to the selected month, for both years', () => {
    const r = resumenPeriodo({ modo: 'acum', mes: 2, año, anterior })!
    expect(r.actual).toMatchObject({ hc: 150, hp: 250, total: 400 })
    expect(r.previo).toMatchObject({ hc: 200, hp: 300, total: 500 })
  })

  it('has no previous period when last year has no data for it', () => {
    expect(resumenPeriodo({ modo: 'mes', mes: 3, año, anterior })!.previo).toBeNull()
    expect(resumenPeriodo({ modo: 'acum', mes: 1, año, anterior: [] })!.previo).toBeNull()
  })

  it('accumulated saving is always Jan..month, whatever the mode (positive = saved)', () => {
    const r = resumenPeriodo({ modo: 'mes', mes: 2, año, anterior })!
    expect(r.ahorro!.kwh).toBe(100)
    expect(r.ahorro!.eur).toBeGreaterThan(0)
    expect(resumenPeriodo({ modo: 'mes', mes: 2, año, anterior: [] })!.ahorro).toBeNull()
  })

  it('returns null when the selected month has no data', () => {
    expect(resumenPeriodo({ modo: 'mes', mes: 5, año, anterior })).toBeNull()
  })
})
