import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { calcularKPI } from '@/lib/data'
import type { EnergyContextType } from '@/lib/EnergyContext'
import HeatmapCosto from '@/components/HeatmapCosto'

const { mockGetByYear } = vi.hoisted(() => ({ mockGetByYear: vi.fn<EnergyContextType['getByYear']>(() => []) }))
vi.mock('@/lib/EnergyContext', () => ({ useEnergy: () => ({ getByYear: mockGetByYear }) }))

const t = { hc: 0.2, hp: 0.3 }
const ene = calcularKPI({ mes: 1, año: 2026, hc: 100, hp: 100 }, t)  // 50 €
const feb = calcularKPI({ mes: 2, año: 2026, hc: 10, hp: 10 }, t)    // 5 €

describe('HeatmapCosto', () => {
  beforeEach(() => mockGetByYear.mockImplementation(año => (año === 2026 ? [ene, feb] : [])))

  it('renders nothing without data', () => {
    mockGetByYear.mockReturnValue([])
    const { container } = render(<HeatmapCosto />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows one row per year with data, the cost of each month and the min/max', () => {
    render(<HeatmapCosto />)
    expect(screen.getByRole('heading', { name: /mapa de calor/i })).toBeInTheDocument()
    expect(screen.getByText('2026')).toBeInTheDocument()
    expect(screen.queryByText('2025')).not.toBeInTheDocument()
    expect(screen.getByTitle('Ene 2026 · 50,00 € · 200 kWh')).toHaveTextContent('50,0€')
    expect(screen.getByText('5,00 € mín')).toBeInTheDocument()
    expect(screen.getByText('50,00 € máx')).toBeInTheDocument()
  })
})

describe('HeatmapCosto con el mes en curso', () => {
  afterEach(() => vi.useRealTimers())

  it('the open month does not set the scale: the minimum comes from the closed months', () => {
    const mar = calcularKPI({ mes: 3, año: 2026, hc: 1, hp: 1 }, t) // 0,50 €: parcial
    mockGetByYear.mockImplementation(año => (año === 2026 ? [ene, feb, mar] : []))
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 2, 5))
    render(<HeatmapCosto />)
    expect(screen.getByText('5,00 € mín')).toBeInTheDocument()
    expect(screen.getByTitle(/Mar 2026 · 0,50 €.*mes en curso/)).toBeInTheDocument()
  })
})
