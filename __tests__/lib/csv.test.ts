import { describe, it, expect } from 'vitest'
import { calcularKPI } from '@/lib/data'
import { csvConsumo } from '@/lib/csv'

describe('csvConsumo', () => {
  it('has a header row and one row per month with fixed decimals', () => {
    const csv = csvConsumo([calcularKPI({ mes: 1, año: 2026, hc: 100, hp: 300 }, { hc: 0.2, hp: 0.3 })])
    expect(csv.split('\n')).toEqual([
      'Mes,HC (kWh),HP (kWh),Total (kWh),Coste HC (€),Coste HP (€),Coste Total (€),% HC,% HP',
      'Ene,100.000,300.000,400.000,20.000,90.000,110.000,25.0,75.0',
    ])
  })
})
