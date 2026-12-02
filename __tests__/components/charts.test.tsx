import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { calcularKPI } from '@/lib/data'
import ConsumoHCHPChart from '@/components/ConsumoHCHPChart'
import CostoEvolucionChart from '@/components/CostoEvolucionChart'
import ComparativaChart from '@/components/ComparativaChart'
import ComparativaHCHPChart from '@/components/ComparativaHCHPChart'
import EficienciaHCChart from '@/components/EficienciaHCChart'

// Recharts' ResponsiveContainer needs ResizeObserver, which jsdom lacks.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver

const ene = calcularKPI({ mes: 1, año: 2026, hc: 100, hp: 300 }, { hc: 0.2, hp: 0.3 })
const feb = calcularKPI({ mes: 2, año: 2026, hc: 50, hp: 50 }, { hc: 0.2, hp: 0.3 })
const eneAnterior = calcularKPI({ mes: 1, año: 2025, hc: 200, hp: 200 }, { hc: 0.2, hp: 0.3 })

const filas = (tabla: HTMLElement) =>
  [...tabla.querySelectorAll('tr')].map(r => [...r.querySelectorAll('th,td')].map(c => c.textContent))

describe('ConsumoHCHPChart', () => {
  it('shows its title, subtitle and a data table with HC, HP and total per month', () => {
    render(<ConsumoHCHPChart data={[ene, feb]} title="Consumo 2026" />)
    expect(screen.getByRole('heading', { name: 'Consumo 2026' })).toBeInTheDocument()
    expect(screen.getByText(/Evolución mensual HC/)).toBeInTheDocument()
    expect(filas(screen.getByRole('table', { name: 'Consumo 2026', hidden: true }))).toEqual([
      ['Mes', 'HC (kWh)', 'HP (kWh)', 'Total (kWh)'],
      ['Ene', '100,00', '300,00', '400,00'],
      ['Feb', '50,00', '50,00', '100,00'],
    ])
  })

  it('shows the previous year in the legend only when previous data is given', () => {
    const { rerender } = render(<ConsumoHCHPChart data={[ene]} />)
    expect(screen.queryByText('2025')).not.toBeInTheDocument()
    rerender(<ConsumoHCHPChart data={[ene]} prevData={[eneAnterior]} prevYear={2025} />)
    expect(screen.getByText('2025')).toBeInTheDocument()
  })
})

describe('CostoEvolucionChart', () => {
  it('shows a data table with the cost of each band per month', () => {
    render(<CostoEvolucionChart data={[ene]} title="Costes" />)
    expect(screen.getByRole('heading', { name: 'Costes' })).toBeInTheDocument()
    expect(filas(screen.getByRole('table', { name: 'Costes', hidden: true }))).toEqual([
      ['Mes', 'Coste HC (€)', 'Coste HP (€)', 'Total (€)'],
      ['Ene', '20,00', '90,00', '110,00'],
    ])
  })
})

describe('ComparativaChart', () => {
  const data = [
    { mes: 1, total1: 400, total2: 300, costo1: 100, costo2: 120 },
    { mes: 2, total1: 0, total2: 50, costo1: 0, costo2: 10 },
  ]

  it('consumption mode: one decimal and signed variation, "—" without base', () => {
    render(<ComparativaChart data={data} mode="consumo" year1={2025} year2={2026} />)
    expect(screen.getByRole('heading', { name: 'Comparativa consumo total (kWh)' })).toBeInTheDocument()
    expect(screen.getByText('2025 (base)')).toBeInTheDocument()
    expect(filas(screen.getByRole('table', { hidden: true }))).toEqual([
      ['Mes', '2025 kWh', '2026 kWh', 'Variación'],
      ['Ene', '400,0', '300,0', '▼ -25,0%'],
      ['Feb', '0,0', '50,0', '—'],
    ])
  })

  it('cost mode: two decimals', () => {
    render(<ComparativaChart data={data} mode="costo" year1={2025} year2={2026} title="Coste" />)
    expect(filas(screen.getByRole('table', { name: 'Coste', hidden: true }))[1]).toEqual(['Ene', '100,00', '120,00', '▲ +20,0%'])
  })
})

describe('ComparativaHCHPChart', () => {
  it('shows a title and a four-item legend', () => {
    render(<ComparativaHCHPChart data={[{ mes: 1, hc1: 1, hc2: 2, hp1: 3, hp2: 4 }]} year1={2025} year2={2026} />)
    expect(screen.getByRole('heading', { name: 'Desglose HC / HP — 2025 vs 2026' })).toBeInTheDocument()
    for (const t of ['HC 2025', 'HC 2026', 'HP 2025', 'HP 2026']) expect(screen.getByText(t)).toBeInTheDocument()
  })
})

describe('EficienciaHCChart', () => {
  it('shows the yearly average share of each band', () => {
    render(<EficienciaHCChart data={[ene, feb]} year={2026} />)
    expect(screen.getByRole('heading', { name: 'Eficiencia HC / HP' })).toBeInTheDocument()
    // ene 25 % HC, feb 50 % HC → media 37,5 %
    expect(screen.getByText('HC 37,5%')).toBeInTheDocument()
    expect(screen.getByText('HP 62,5%')).toBeInTheDocument()
  })
})

describe('mes en curso en los gráficos', () => {
  afterEach(() => vi.useRealTimers())

  it('keeps the open month in the data table and adds no extra legend entry for its dashed segment', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 1, 10)) // 10 feb 2026: febrero sigue abierto
    render(<ConsumoHCHPChart data={[ene, feb]} title="Consumo 2026" />)
    expect(filas(screen.getByRole('table', { name: 'Consumo 2026', hidden: true })).map(f => f[0])).toEqual(['Mes', 'Ene', 'Feb'])
    expect(screen.queryByText(/mes en curso/i)).not.toBeInTheDocument()
  })

  it('renders the cost chart with an open month too', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 1, 10))
    render(<CostoEvolucionChart data={[ene, feb]} title="Coste 2026" />)
    expect(filas(screen.getByRole('table', { name: 'Coste 2026', hidden: true })).map(f => f[0])).toEqual(['Mes', 'Ene', 'Feb'])
  })
})
