import { describe, it, expect } from 'vitest'
import { desplazarCarga, simularTarifa, tendencia, ratioHPHC, anualizar, aOtraFranja, aOtraFranjaAnual, escenarios } from '@/lib/calculadora'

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

describe("anualizar", () => {
  it("estimates a year as twelve times the month", () => {
    expect(anualizar(4.214)).toBeCloseTo(50.568)
    expect(anualizar(-10)).toBe(-120)
  })
})

describe("desplazarCarga: diferencia", () => {
  it("is the cost change (negative = saves); it grows if HC is dearer than HP", () => {
    expect(desplazarCarga({ hc: 100, hp: 200 }, { hc: 0.2, hp: 0.3 }, 50).diferencia).toBeCloseTo(-5)
    expect(desplazarCarga({ hc: 100, hp: 200 }, { hc: 0.3, hp: 0.2 }, 50).diferencia).toBeCloseTo(5)
  })
})

describe('aOtraFranja', () => {
  const tarifa = { hc: 0.2, hp: 0.3 }

  it('prices the HC kWh at the HP rate and the HP kWh at the HC rate', () => {
    const r = aOtraFranja({ hc: 100, hp: 40 }, tarifa)
    expect(r.hc).toEqual({ kwh: 100, actual: 20, enOtra: 30, diferencia: expect.closeTo(10, 9) })
    expect(r.hp).toEqual({ kwh: 40, actual: 12, enOtra: 8, diferencia: expect.closeTo(-4, 9) })
  })

  it('a band without consumption costs nothing either way', () => {
    const r = aOtraFranja({ hc: 0, hp: 10 }, tarifa)
    expect(r.hc).toEqual({ kwh: 0, actual: 0, enOtra: 0, diferencia: 0 })
  })
})

describe('aOtraFranjaAnual', () => {
  const mes = (mesN: number, hc: number, hp: number, tarifaHC: number, tarifaHP: number) =>
    ({ mes: mesN, año: 2026, hc, hp, tarifaHC, tarifaHP } as Parameters<typeof aOtraFranjaAnual>[0][number])

  it('adds up month by month, each with its own tariff', () => {
    const r = aOtraFranjaAnual([mes(1, 100, 50, 0.2, 0.3), mes(2, 100, 50, 0.1, 0.4)])
    // HC: actual 100*0.2 + 100*0.1 = 30; a precio HP 100*0.3 + 100*0.4 = 70
    expect(r.hc.kwh).toBe(200)
    expect(r.hc.actual).toBeCloseTo(30, 9)
    expect(r.hc.enOtra).toBeCloseTo(70, 9)
    expect(r.hc.diferencia).toBeCloseTo(40, 9)
    // HP: actual 50*0.3 + 50*0.4 = 35; a precio HC 50*0.2 + 50*0.1 = 15
    expect(r.hp.actual).toBeCloseTo(35, 9)
    expect(r.hp.enOtra).toBeCloseTo(15, 9)
  })

  it('an empty year is all zeros', () => {
    expect(aOtraFranjaAnual([]).hc).toEqual({ kwh: 0, actual: 0, enOtra: 0, diferencia: 0 })
  })
})

describe('escenarios', () => {
  // 100 kWh HC a 0,2 y 300 kWh HP a 0,3: se paga 20 + 90 = 110
  const comparacion = aOtraFranja({ hc: 100, hp: 300 }, { hc: 0.2, hp: 0.3 })

  it('prices the same consumption all at HP, all at HC and as it was', () => {
    const e = escenarios(comparacion)
    expect(e.actual).toBeCloseTo(110, 9)
    expect(e.todoHP).toBeCloseTo(120, 9) // 400 * 0,3
    expect(e.todoHC).toBeCloseTo(80, 9)  // 400 * 0,2
  })

  it('already saved = what the HC kWh would have cost extra at HP; could still save = HP kWh moved to HC', () => {
    const e = escenarios(comparacion)
    expect(e.ahorrado).toBeCloseTo(10, 9)   // 120 - 110
    expect(e.potencial).toBeCloseTo(30, 9)  // 110 - 80
  })

  it('nothing consumed means nothing saved', () => {
    const e = escenarios(aOtraFranja({ hc: 0, hp: 0 }, { hc: 0.2, hp: 0.3 }))
    expect([e.actual, e.ahorrado, e.potencial]).toEqual([0, 0, 0])
  })
})
