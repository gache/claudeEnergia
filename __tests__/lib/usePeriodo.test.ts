import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { usePeriodo } from '@/lib/usePeriodo'

describe('usePeriodo', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 10, 15)) })
  afterEach(() => vi.useRealTimers())

  it('starts at the current year and month', () => {
    const { result } = renderHook(() => usePeriodo())
    expect(result.current.año).toBe(2026)
    expect(result.current.mes).toBe(11)
  })

  it('can start at another year, keeping the current month', () => {
    const { result } = renderHook(() => usePeriodo(2024))
    expect(result.current).toMatchObject({ año: 2024, mes: 11 })
  })

  it('changes year and month together', () => {
    const { result } = renderHook(() => usePeriodo())
    act(() => result.current.setPeriodo(2025, 3))
    expect(result.current).toMatchObject({ año: 2025, mes: 3 })
  })
})
