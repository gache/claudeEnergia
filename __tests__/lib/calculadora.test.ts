import { describe, it, expect } from 'vitest'
import { desplazarCarga, simularTarifa, tendencia, ratioHPHC } from '@/lib/calculadora'

const tarifa = { hc: 0.2, hp: 0.3 }

describe('desplazarCarga', () => {
  it('moves kWh from HP to HC and reports the saving', () => {
    const r = desplazarCarga({ hc: 100, hp: 200 }, tarifa, 50)
    expect(r).toMatchObject({ hc: 150, hp: 150 })
    expect(r.costoActual).toBeCloseTo(80)
    expect(r.costo).toBeCloseTo(75)
    expect(r.ahorro).toBeCloseTo(5)
  })

  it('never moves more than the HP consumption', () => {
    const r = desplazarCarga({ hc: 0, hp: 10 }, tarifa, 50)
    expect(r).toMatchObject({ hc: 10, hp: 0 })
    expect(r.ahorro).toBeCloseTo(1)
  })
})

describe('simularTarifa', () => {
  it('returns the simulated cost and its difference with the current one', () => {
    const r = simularTarifa({ hc: 100, hp: 100 }, tarifa, { hc: 0.1, hp: 0.3 })
    expect(r.costoActual).toBeCloseTo(50)
    expect(r.costo).toBeCloseTo(40)
    expect(r.diferencia).toBeCloseTo(-10)
  })
})

describe('tendencia', () => {
  it.each([[-1, 'ahorro'], [1, 'extra'], [0, 'igual']] as const)('%s → %s', (dif, t) => {
    expect(tendencia(dif)).toBe(t)
  })
})

describe('ratioHPHC', () => {
  it('is how many times HP costs HC, or null without an HC price', () => {
    expect(ratioHPHC({ hc: 0.2, hp: 0.3 })).toBeCloseTo(1.5)
    expect(ratioHPHC({ hc: 0, hp: 0.3 })).toBeNull()
  })
})
