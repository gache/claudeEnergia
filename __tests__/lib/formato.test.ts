import { describe, it, expect } from 'vitest'
import { conSigno } from '@/lib/formato'

describe('conSigno', () => {
  it('prefixes a plus sign to positives; negatives keep their minus', () => {
    expect(conSigno(3.214, 1)).toBe('+3.2')
    expect(conSigno(-3.214, 1)).toBe('-3.2')
  })
  it('does not sign zero', () => {
    expect(conSigno(0, 2)).toBe('0.00')
  })
  it('rounds to the given decimals', () => {
    expect(conSigno(10, 3)).toBe('+10.000')
    expect(conSigno(7.6, 0)).toBe('+8')
  })
})
