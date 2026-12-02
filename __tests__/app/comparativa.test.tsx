import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { calcularKPI } from '@/lib/data'
import type { EnergyContextType } from '@/lib/EnergyContext'
import ComparativaPage from '@/app/comparativa/page'

const { mockGetByYear, mockRegistros } = vi.hoisted(() => ({
  mockGetByYear: vi.fn<EnergyContextType['getByYear']>(() => []),
  mockRegistros: { value: [] as { mes: number; año: number; hc: number; hp: number }[] },
}))

vi.mock('next/dynamic', () => ({ default: () => () => <div data-testid="chart" /> }))
vi.mock('@/components/ComparativaChart', () => ({ default: () => <div data-testid="comparativa-chart" /> }))
vi.mock('@/components/ChartSkeleton', () => ({ default: () => <div /> }))
vi.mock('@/components/TableSkeleton', () => ({ default: () => <div /> }))
vi.mock('@/lib/EnergyContext', () => ({
  useEnergy: () => ({
    getByYear: mockGetByYear,
    get registros() { return mockRegistros.value },
    tarifas: [], syncStatus: 'ok' as const,
    addOrUpdate: vi.fn(), removeRegistro: vi.fn(),
    setTarifa: vi.fn(), getTarifa: vi.fn(() => ({ hc: 0.19008, hp: 0.27436 })),
    kpiFor: vi.fn<EnergyContextType['kpiFor']>(() => null),
  }),
}))

const kpi2025 = [
  calcularKPI({ mes: 1, año: 2025, hc: 80,  hp: 150 }),
  calcularKPI({ mes: 2, año: 2025, hc: 90,  hp: 160 }),
]
const kpi2026 = [
  calcularKPI({ mes: 1, año: 2026, hc: 100, hp: 200 }),
  calcularKPI({ mes: 2, año: 2026, hc: 110, hp: 190 }),
]

describe('ComparativaPage', () => {
  beforeEach(() => {
    mockGetByYear.mockReturnValue([])
    mockRegistros.value = []
  })

  it('renders heading "Comparativa interanual"', () => {
    render(<ComparativaPage />)
    expect(screen.getByRole('heading', { name: /comparativa interanual/i })).toBeInTheDocument()
  })

  it('renders Base and Comp. year selector labels', () => {
    render(<ComparativaPage />)
    expect(screen.getByText('Base')).toBeInTheDocument()
    expect(screen.getByText('Comp.')).toBeInTheDocument()
  })

  describe('with data for two years', () => {
    beforeEach(() => {
      mockRegistros.value = [
        ...kpi2025.map(k => ({ mes: k.mes, año: 2025, hc: k.hc, hp: k.hp })),
        ...kpi2026.map(k => ({ mes: k.mes, año: 2026, hc: k.hc, hp: k.hp })),
      ]
      mockGetByYear.mockImplementation((y: number) =>
        y === 2025 ? kpi2025 : y === 2026 ? kpi2026 : []
      )
    })

    it('renders comparison table with month rows', () => {
      render(<ComparativaPage />)
      expect(screen.getByRole('table')).toBeInTheDocument()
    })

    it('shows summary KPI labels', () => {
      render(<ComparativaPage />)
      expect(screen.getByText('Var. media consumo')).toBeInTheDocument()
      expect(screen.getByText('Var. media coste')).toBeInTheDocument()
    })

    it('shows the average consumption variation and the accumulated totals', () => {
      render(<ComparativaPage />)
      // ene 230→300 (+30,4 %), feb 250→300 (+20 %) → media +25,2 %
      expect(screen.getByText('▲ +25,2%')).toBeInTheDocument()
      expect(screen.getByText('480,00')).toBeInTheDocument()
      expect(screen.getByText('600,00')).toBeInTheDocument()
    })

    it('shows the comparison table headers', () => {
      render(<ComparativaPage />)
      expect(screen.getAllByRole('columnheader').map(c => c.textContent)).toEqual(
        ['Mes', 'kWh 2025', 'kWh 2026', 'Var% Total', 'Var% HC', 'Var% HP', '€ 2025', '€ 2026', 'Var% Coste'])
    })

    it('year pickers are labelled', () => {
      render(<ComparativaPage />)
      expect(screen.getByLabelText('Base')).toHaveValue('2025')
      expect(screen.getByLabelText('Comp.')).toHaveValue('2026')
    })

    it('shows the accumulated saving card', () => {
      render(<ComparativaPage />)
      // coste 2026 > 2025 → gasto extra con "+"
      expect(screen.getByText(/Ahorro total acumulado/)).toBeInTheDocument()
      expect(screen.getByText(/^\+[\d.]+,\d{2} €$/)).toBeInTheDocument()
      expect(screen.getAllByText('2 meses comparados').length).toBeGreaterThan(0)
    })

    it('shows best and worst month with a signed variation', () => {
      render(<ComparativaPage />)
      expect(screen.getByText('▲ +20,0% vs 2025')).toBeInTheDocument()
      expect(screen.getByText('▲ +30,4% vs 2025')).toBeInTheDocument()
    })

    it('does not print "+-" for the worst month when every month improved', () => {
      mockGetByYear.mockImplementation((y: number) =>
        y === 2025 ? kpi2025 : y === 2026
          ? [calcularKPI({ mes: 1, año: 2026, hc: 70, hp: 130 }), calcularKPI({ mes: 2, año: 2026, hc: 90, hp: 150 })]
          : []
      )
      render(<ComparativaPage />)
      expect(screen.getByText('▼ -13,0% vs 2025')).toBeInTheDocument()
      expect(screen.getByText('▼ -4,0% vs 2025')).toBeInTheDocument()
    })
  })

  it('shows zero compared months and no best/worst month when no paired data', () => {
    render(<ComparativaPage />)
    expect(screen.getByText('0 meses comparados')).toBeInTheDocument()
    expect(screen.getAllByText('Sin datos')).toHaveLength(2)
  })
})

describe('ComparativaPage con el mes en curso', () => {
  afterEach(() => vi.useRealTimers())

  it('leaves the open month out of the averages and flags it in the table', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 1, 10)) // febrero 2026 sigue abierto
    mockGetByYear.mockImplementation((y: number) => (y === 2025 ? kpi2025 : y === 2026 ? kpi2026 : []))
    mockRegistros.value = [{ mes: 1, año: 2026, hc: 0, hp: 0 }]
    render(<ComparativaPage />)
    // solo enero cuenta: 230 → 300 = +30,4 %
    expect(screen.getByText('▲ +30,4%')).toBeInTheDocument()
    expect(screen.getAllByText('en curso').length).toBeGreaterThan(0)
  })
})
