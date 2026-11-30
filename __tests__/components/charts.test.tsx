import { describe, it, expect } from 'vitest'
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
      ['Ene', '100.000', '300.000', '400.000'],
      ['Feb', '50.000', '50.000', '100.000'],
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
      ['Ene', '20.000', '90.000', '110.000'],
    ])
  })
})

describe('ComparativaChart', () => {
  const data = [
    { mes: 1, total2025: 400, total2026: 300, costo2025: 100, costo2026: 120 },
    { mes: 2, total2025: 0, total2026: 50, costo2025: 0, costo2026: 10 },
  ]

  it('consumption mode: one decimal and signed variation, "—" without base', () => {
    render(<ComparativaChart data={data} mode="consumo" year1={2025} year2={2026} />)
    expect(screen.getByRole('heading', { name: 'Comparativa consumo total (kWh)' })).toBeInTheDocument()
    expect(screen.getByText('2025 (base)')).toBeInTheDocument()
    expect(filas(screen.getByRole('table', { hidden: true }))).toEqual([
      ['Mes', '2025 kWh', '2026 kWh', 'Variación'],
      ['Ene', '400.0', '300.0', '-25.0%'],
      ['Feb', '0.0', '50.0', '—'],
    ])
  })

  it('cost mode: three decimals', () => {
    render(<ComparativaChart data={data} mode="costo" year1={2025} year2={2026} title="Coste" />)
    expect(filas(screen.getByRole('table', { name: 'Coste', hidden: true }))[1]).toEqual(['Ene', '100.000', '120.000', '+20.0%'])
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
    expect(screen.getByText('HC 37.5%')).toBeInTheDocument()
    expect(screen.getByText('HP 62.5%')).toBeInTheDocument()
  })
})
