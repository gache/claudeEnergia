import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { calcularKPI } from '@/lib/data'
import type { EnergyContextType } from '@/lib/EnergyContext'
import DashboardPage from '@/app/page'

const { mockKpiFor, mockGetByYear } = vi.hoisted(() => ({
  mockKpiFor: vi.fn<EnergyContextType['kpiFor']>(() => null),
  mockGetByYear: vi.fn<EnergyContextType['getByYear']>(() => []),
}))

vi.mock('next/dynamic', () => ({
  default: () => () => <div data-testid="chart" />,
}))
vi.mock('@/components/ConsumoHCHPChart', () => ({ default: () => <div data-testid="consumo-chart" /> }))
vi.mock('@/components/CostoEvolucionChart', () => ({ default: () => <div data-testid="costo-chart" /> }))
vi.mock('@/lib/EnergyContext', () => ({
  useEnergy: () => ({
    kpiFor: mockKpiFor,
    getByYear: mockGetByYear,
    registros: [], tarifas: [], syncStatus: 'ok' as const,
    addOrUpdate: vi.fn(), removeRegistro: vi.fn(),
    getTarifa: vi.fn(() => ({ hc: 0.19008, hp: 0.27436 })),
    setTarifa: vi.fn(),
  }),
}))

const kpiJan = calcularKPI({ mes: 1, año: 2026, hc: 150, hp: 250 })  // total=400, hc 37.5%, hp 62.5%

describe('DashboardPage', () => {
  beforeEach(() => {
    mockKpiFor.mockReturnValue(null)
    mockGetByYear.mockReturnValue([])
  })

  describe('empty state', () => {
    it('renders "Sin datos" message when no records exist', () => {
      render(<DashboardPage />)
      expect(screen.getByText(/sin datos/i)).toBeInTheDocument()
    })

    it('renders link to /registro in empty state', () => {
      render(<DashboardPage />)
      expect(screen.getByRole('link', { name: /registrar consumo/i })).toHaveAttribute('href', '/registro')
    })
  })

  describe('with data', () => {
    beforeEach(() => {
      mockKpiFor.mockReturnValue(kpiJan)
      mockGetByYear.mockReturnValue([kpiJan])
    })

    it.each(['Mes', 'Acumulado'])('says HP dominates when HP > HC in %s mode', (modo) => {
      render(<DashboardPage />)
      fireEvent.click(screen.getByRole('button', { name: modo }))
      expect(screen.getByText('Domina HP')).toBeInTheDocument()
      expect(screen.queryByText('Ventaja HC')).not.toBeInTheDocument()
    })

    it('renders "Dashboard Energético" heading', () => {
      render(<DashboardPage />)
      expect(screen.getByRole('heading', { name: /dashboard energético/i })).toBeInTheDocument()
    })

    it('renders Consumo HC card with correct value', () => {
      render(<DashboardPage />)
      expect(screen.getByText('Consumo HC')).toBeInTheDocument()
      expect(screen.getAllByText('150,000').length).toBeGreaterThan(0)
    })

    it('renders Consumo HP card with correct value', () => {
      render(<DashboardPage />)
      expect(screen.getByText('Consumo HP')).toBeInTheDocument()
      expect(screen.getAllByText('250,000').length).toBeGreaterThan(0)
    })

    it('renders Consumo Total card with correct value', () => {
      render(<DashboardPage />)
      expect(screen.getByText('Consumo Total')).toBeInTheDocument()
      expect(screen.getAllByText('400,000').length).toBeGreaterThan(0)
    })

    it('renders Costo Total card', () => {
      render(<DashboardPage />)
      expect(screen.getByText('Costo Total')).toBeInTheDocument()
    })

    it('shows HC and HP tariff badges in header', () => {
      render(<DashboardPage />)
      expect(screen.getByText(/HC.*€\/kWh/)).toBeInTheDocument()
      expect(screen.getByText(/HP.*€\/kWh/)).toBeInTheDocument()
    })

    it('renders the consumption share and cost breakdown sections', () => {
      render(<DashboardPage />)
      expect(screen.getByRole('heading', { name: /participación del consumo/i })).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: /desglose del costo/i })).toBeInTheDocument()
    })

    it('shows year-end estimate with the number of remaining months', () => {
      render(<DashboardPage />)
      expect(screen.getByRole('heading', { name: 'Estimado 2026' })).toBeInTheDocument()
      expect(screen.getByText(/11m restantes/)).toBeInTheDocument()
    })

    it('estimates HC and HP for the year from the monthly average', () => {
      render(<DashboardPage />)
      // Jan: HC 150, HP 250 → 11 more months at the same average
      expect(screen.getByText('150 + ~1.650')).toBeInTheDocument()
      expect(screen.getByText('250 + ~2.750')).toBeInTheDocument()
    })
  })

  describe('month comparison cards', () => {
    const prevJan = calcularKPI({ mes: 1, año: 2025, hc: 0, hp: 200 })  // HC 0 el año anterior

    beforeEach(() => {
      mockKpiFor.mockImplementation((mes, año) => (año === 2026 ? kpiJan : año === 2025 ? prevJan : null))
      mockGetByYear.mockImplementation(año => (año === 2026 ? [kpiJan] : año === 2025 ? [prevJan] : []))
    })

    it('shows the signed variation against the previous year', () => {
      render(<DashboardPage />)
      // total 400 vs 200 → +100 %; HP 250 vs 200 → +25 %
      expect(screen.getAllByText('+100%').length).toBeGreaterThan(0)
      expect(screen.getAllByText('+25%').length).toBeGreaterThan(0)
    })

    it('KPI cards show how much more was consumed than last year', () => {
      render(<DashboardPage />)
      // HC 150 vs 0 → sin base, no se muestra diferencia; HP 250 vs 200; total 400 vs 200
      expect(screen.queryByText('150,000 kWh')).not.toBeInTheDocument()
      expect(screen.getByText('50,000 kWh')).toBeInTheDocument()
      expect(screen.getByText('200,000 kWh')).toBeInTheDocument()
    })

    it('warns when consumption grew more than 15 % against last year', () => {
      render(<DashboardPage />)
      // total 400 vs 200 → +100 %; HP 250 vs 200 → +25 %; HC sin base
      expect(screen.getByText(/consumo \+100% vs 2025/)).toBeInTheDocument()
      expect(screen.getByText('· HP +25%')).toBeInTheDocument()
      expect(screen.queryByText(/· HC/)).not.toBeInTheDocument()
    })

    it('does not print "Infinity" when the previous value was zero', () => {
      render(<DashboardPage />)
      expect(screen.queryByText(/Infinity/)).not.toBeInTheDocument()
    })
  })

  it('KPI cards show the saving and an unsigned % when consumption dropped', () => {
    const prevJan = calcularKPI({ mes: 1, año: 2025, hc: 300, hp: 500 })
    mockKpiFor.mockImplementation((mes, año) => (año === 2026 ? kpiJan : año === 2025 ? prevJan : null))
    mockGetByYear.mockImplementation(año => (año === 2026 ? [kpiJan] : año === 2025 ? [prevJan] : []))
    render(<DashboardPage />)
    // HC 150 vs 300 → 150 menos, −50 %; total 400 vs 800 → 400 menos, −50 %
    expect(screen.getByText('150,000 kWh')).toBeInTheDocument()
    expect(screen.getAllByText('400,000 kWh').length).toBeGreaterThan(0)
    const hc = screen.getByText('Consumo HC').closest('div')!.parentElement!
    expect(hc.textContent).not.toMatch(/[-−]\d/)
    expect(screen.getAllByText('▼ 50%').length).toBeGreaterThan(0)
    expect(screen.queryByText('vs 2025')).not.toBeInTheDocument()
  })

  it("shows the accumulated saving against last year", () => {
    const prevJan = calcularKPI({ mes: 1, año: 2025, hc: 300, hp: 500 })
    mockKpiFor.mockImplementation((mes, año) => (año === 2026 ? kpiJan : año === 2025 ? prevJan : null))
    mockGetByYear.mockImplementation(año => (año === 2026 ? [kpiJan] : año === 2025 ? [prevJan] : []))
    render(<DashboardPage />)
    const ahorro = screen.getByRole("heading", { name: /ahorro acumulado/i }).parentElement!
    expect(within(ahorro).getByText("400 kWh")).toBeInTheDocument()
    expect(screen.getByText("menos consumo")).toBeInTheDocument()
    expect(screen.getByText("gastado menos")).toBeInTheDocument()
  })

  it("marks the active view mode as pressed", () => {
    mockKpiFor.mockReturnValue(kpiJan)
    mockGetByYear.mockReturnValue([kpiJan])
    render(<DashboardPage />)
    fireEvent.click(screen.getByRole("button", { name: "Acumulado" }))
    expect(screen.getByRole("button", { name: "Acumulado" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByRole("button", { name: "Mes" })).toHaveAttribute("aria-pressed", "false")
  })

  it('does not show year-end estimate when there is no data', () => {
    render(<DashboardPage />)
    expect(screen.queryByRole('heading', { name: /estimado/i })).not.toBeInTheDocument()
  })
})

describe('DashboardPage con el mes en curso', () => {
  const prevJan = calcularKPI({ mes: 1, año: 2025, hc: 50, hp: 50 })
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 0, 15)) // enero 2026 sigue abierto
    mockKpiFor.mockImplementation((mes, año) => (año === 2026 ? kpiJan : año === 2025 ? prevJan : null))
    mockGetByYear.mockImplementation(año => (año === 2026 ? [kpiJan] : año === 2025 ? [prevJan] : []))
  })
  afterEach(() => vi.useRealTimers())

  it('explains that the month is partial but still shows the kWh difference on each card', () => {
    render(<DashboardPage />)
    expect(screen.getByText(/mes en curso/i)).toBeInTheDocument()
    // enero 2026 (HC 150, HP 250, total 400) frente a enero 2025 (50/50/100): cada tarjeta enseña cuántos kWh más
    expect(screen.getByText('100,000 kWh')).toBeInTheDocument()
    expect(screen.getAllByText('▲ 200%').length).toBeGreaterThan(0)
    expect(screen.getByText('200,000 kWh')).toBeInTheDocument()
    expect(screen.getByText('300,000 kWh')).toBeInTheDocument()
    // pero ni alerta ni ahorro acumulado: el mes aún no ha terminado
    expect(screen.queryByText(/consumo \+\d+% vs/)).not.toBeInTheDocument()
    expect(screen.queryByText(/ahorro acumulado/i)).not.toBeInTheDocument()
  })

  it('the open month badge is neutral and says it is partial, not green or red', () => {
    render(<DashboardPage />)
    const badge = screen.getAllByText('▲ 200%')[0]
    expect(badge.className).toContain('text-slate-500')
    expect(badge.className).not.toMatch(/savings|hp-/)
    expect(screen.getAllByText('parcial').length).toBeGreaterThanOrEqual(3)
  })

  it('a closed month keeps the coloured badge and no "parcial" label', () => {
    vi.setSystemTime(new Date(2026, 5, 15)) // junio: enero ya está cerrado
    render(<DashboardPage />)
    expect(screen.queryByText('parcial')).not.toBeInTheDocument()
    expect(screen.getAllByText('▲ 200%')[0].className).toContain('text-hp-700')
  })

  it('each card shows its value with three decimals', () => {
    render(<DashboardPage />)
    expect(screen.getByText('150,000')).toBeInTheDocument()
    expect(screen.getByText('250,000')).toBeInTheDocument()
    expect(screen.getByText('400,000')).toBeInTheDocument()
  })

  it('the consumption cards do not show a price underneath', () => {
    render(<DashboardPage />)
    const hc = screen.getByText('Consumo HC').closest('div')!.parentElement!
    expect(within(hc).queryByText(/€/)).not.toBeInTheDocument()
  })
})
