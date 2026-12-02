import { describe, it, expect } from 'vitest'
import { conTramoParcial, valorConParcial } from '@/components/chart/parcial'

const filas = [
  { mes: 'Oct', HC: 100, HP: 40 },
  { mes: 'Nov', HC: 120, HP: 50 },
  { mes: 'Dic', HC: 5, HP: 2 },
]

describe('conTramoParcial', () => {
  it('cuts the open month from the solid series and gives it its own dashed segment from the last closed month', () => {
    const r = conTramoParcial(filas, ['HC', 'HP'], 2)
    // the solid line ends in November
    expect(r.map(f => f.HC)).toEqual([100, 120, null])
    // the dashed segment links November to the open December
    expect(r.map(f => f['HC·parcial'])).toEqual([null, 120, 5])
    expect(r.map(f => f['HP·parcial'])).toEqual([null, 50, 2])
  })

  it('leaves the rows untouched when no month is open', () => {
    expect(conTramoParcial(filas, ['HC', 'HP'], -1)).toBe(filas)
  })

  it('an open first month has no previous point to link to', () => {
    const r = conTramoParcial(filas, ['HC'], 0)
    expect(r.map(f => f.HC)).toEqual([null, 120, 5])
    expect(r.map(f => f['HC·parcial'])).toEqual([100, null, null])
  })
})

describe('valorConParcial', () => {
  it('reads the solid value, and falls back to the dashed one for the open month', () => {
    const payload = [{ dataKey: 'HC·parcial', value: 5 }]
    expect(valorConParcial(payload, 'HC')).toBe(5)
    expect(valorConParcial([{ dataKey: 'HC', value: 7 }, ...payload], 'HC')).toBe(7)
    expect(valorConParcial([], 'HC')).toBeNull()
  })
})
