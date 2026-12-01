import { describe, it, expect } from 'vitest'
import { calcularKPI } from '@/lib/data'
import { variacionPct, proyectarAño } from '@/lib/proyeccion'

const tarifa = { hc: 0.1, hp: 0.2 }
const kpi = (mes: number, año: number, hc: number, hp: number) => calcularKPI({ mes, año, hc, hp }, tarifa)

describe('variacionPct', () => {
  it('returns the rounded percentage change against the previous value', () => {
    expect(variacionPct(115, 100)).toBe(15)
    expect(variacionPct(90, 120)).toBe(-25)
    expect(variacionPct(101.4, 100)).toBe(1)
  })

  it('is undefined when there is no previous value or it is zero', () => {
    expect(variacionPct(50, undefined)).toBeUndefined()
    expect(variacionPct(50, 0)).toBeUndefined()
  })
})

describe('proyectarAño', () => {
  it('fills remaining months with the average of the months so far when no previous year', () => {
    const p = proyectarAño([kpi(1, 2026, 100, 200), kpi(2, 2026, 300, 400)], [], 2)!
    expect(p.mesesRestantes).toBe(10)
    expect(p.usaAñoAnterior).toBe(false)
    expect(p.acumulado).toMatchObject({ hc: 400, hp: 600, kwh: 1000 })
    expect(p.restante).toMatchObject({ hc: 2000, hp: 3000, kwh: 5000 })
    expect(p.total).toMatchObject({ hc: 2400, hp: 3600, kwh: 6000 })
    expect(p.total.costo).toBeCloseTo(2400 * 0.1 + 3600 * 0.2)
  })

  it('uses the previous year for remaining months that have data, average for the rest', () => {
    const actual = [kpi(1, 2026, 100, 100)]                     // average: 100 / 100
    const anterior = [kpi(2, 2025, 50, 70), kpi(12, 2025, 10, 20)]
    const p = proyectarAño(actual, anterior, 1)!
    expect(p.usaAñoAnterior).toBe(true)
    // Feb and Dec from 2025; the other 9 months at the 2026 average
    expect(p.restante.hc).toBe(50 + 10 + 9 * 100)
    expect(p.restante.hp).toBe(70 + 20 + 9 * 100)
  })

  it('is null when there is nothing to project from', () => {
    expect(proyectarAño([], [kpi(5, 2025, 1, 1)], 4)).toBeNull()
  })

  it('in December nothing remains: the total is what is accumulated', () => {
    const p = proyectarAño([kpi(11, 2026, 10, 20), kpi(12, 2026, 1, 1)], [], 12)!
    expect(p.mesesRestantes).toBe(0)
    expect(p.usaAñoAnterior).toBe(false)
    expect(p.restante.kwh).toBe(0)
    expect(p.total).toEqual(p.acumulado)
  })
})
