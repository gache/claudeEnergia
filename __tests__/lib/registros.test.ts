import { describe, it, expect } from 'vitest'
import { reemplazarOAñadir, tarifaVigente } from '@/lib/registros'

describe('reemplazarOAñadir', () => {
  const ene = { año: 2026, mes: 1, v: 'a' }
  const mar = { año: 2026, mes: 3, v: 'b' }

  it('replaces the item with the same año+mes in place', () => {
    expect(reemplazarOAñadir([ene, mar], { año: 2026, mes: 3, v: 'z' })).toEqual([ene, { año: 2026, mes: 3, v: 'z' }])
  })

  it('adds a new item keeping the list sorted by date', () => {
    const feb = { año: 2026, mes: 2, v: 'c' }
    const dic = { año: 2025, mes: 12, v: 'd' }
    expect(reemplazarOAñadir([ene, mar], feb)).toEqual([ene, feb, mar])
    expect(reemplazarOAñadir([ene, mar], dic)).toEqual([dic, ene, mar])
  })
})

describe('tarifaVigente', () => {
  const tarifas = [
    { año: 2025, mes: 1, hc: 0.1, hp: 0.2 },
    { año: 2026, mes: 3, hc: 0.3, hp: 0.4 },
  ]

  it('uses the most recent tariff that started on or before the month', () => {
    expect(tarifaVigente(tarifas, 2026, 2)).toEqual({ hc: 0.1, hp: 0.2 })
    expect(tarifaVigente(tarifas, 2026, 3)).toEqual({ hc: 0.3, hp: 0.4 })
    expect(tarifaVigente(tarifas, 2027, 1)).toEqual({ hc: 0.3, hp: 0.4 })
  })

  it('falls back to the default tariff before any recorded one', () => {
    expect(tarifaVigente(tarifas, 2024, 6)).toEqual({ hc: 0.19008, hp: 0.27436 })
  })
})
