import { describe, it, expect } from 'vitest'
import { calcularKPI } from '@/lib/data'
import { resumenPeriodo, ultimoMesCerrado, indiceMesEnCurso, esMesEnCurso } from '@/lib/dashboard'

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

describe('ultimoMesCerrado', () => {
  it('the current month of the current year is still open', () => {
    expect(ultimoMesCerrado({ año: 2026, mes: 12, hoy: { año: 2026, mes: 12 } })).toBe(11)
    expect(ultimoMesCerrado({ año: 2026, mes: 5, hoy: { año: 2026, mes: 5 } })).toBe(4)
  })

  it('a month already past is closed', () => {
    expect(ultimoMesCerrado({ año: 2026, mes: 3, hoy: { año: 2026, mes: 12 } })).toBe(3)
  })

  it('any month of a past year is closed', () => {
    expect(ultimoMesCerrado({ año: 2025, mes: 12, hoy: { año: 2026, mes: 1 } })).toBe(12)
  })

  it('in January nothing of the current year is closed yet', () => {
    expect(ultimoMesCerrado({ año: 2026, mes: 1, hoy: { año: 2026, mes: 1 } })).toBe(0)
  })
})

describe('indiceMesEnCurso', () => {
  const datos = [k(1, 2026, 1, 1), k(2, 2026, 1, 1), k(3, 2026, 1, 1)]

  it('finds the position of the month still open', () => {
    expect(indiceMesEnCurso(datos, { año: 2026, mes: 3 })).toBe(2)
  })

  it('is -1 when the data do not include the current month, or are from another year', () => {
    expect(indiceMesEnCurso(datos, { año: 2026, mes: 8 })).toBe(-1)
    expect(indiceMesEnCurso(datos, { año: 2027, mes: 3 })).toBe(-1)
  })
})

describe('esMesEnCurso', () => {
  it('is true only for the current month of the current year', () => {
    expect(esMesEnCurso(2026, 12, { año: 2026, mes: 12 })).toBe(true)
    expect(esMesEnCurso(2026, 11, { año: 2026, mes: 12 })).toBe(false)
    expect(esMesEnCurso(2025, 12, { año: 2026, mes: 12 })).toBe(false)
  })
})

describe('resumenPeriodo con un mes en curso', () => {
  const anterior = [k(1, 2025, 100, 100), k(2, 2025, 100, 100), k(3, 2025, 100, 100)]
  const año = [k(1, 2026, 90, 90), k(2, 2026, 90, 90), k(3, 2026, 5, 5)] // marzo acaba de empezar

  it('computes the saving over closed months only when told where the closed months end', () => {
    const conMesAbierto = resumenPeriodo({ modo: 'acum', mes: 3, año, anterior })!
    expect(conMesAbierto.ahorro!.kwh).toBe(600 - 370)            // marzo parcial infla el ahorro
    const cerrados = resumenPeriodo({ modo: 'acum', mes: 3, año, anterior, cierre: 2 })!
    expect(cerrados.ahorro!.kwh).toBe(400 - 360)                 // solo ene y feb
  })
})
