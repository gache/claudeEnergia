import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import TablaConsumo from '@/components/TablaConsumo'
import { calcularKPI } from '@/lib/data'

const makeKPI = (mes: number) =>
  calcularKPI({ mes, año: 2026, hc: 100, hp: 200 })

describe('TablaConsumo', () => {
  it('renders "0 meses" badge for empty data', () => {
    render(<TablaConsumo data={[]} />)
    expect(screen.getByText('0 meses')).toBeInTheDocument()
  })

  it('renders "1 mes" for single-row data (singular)', () => {
    render(<TablaConsumo data={[makeKPI(1)]} />)
    expect(screen.getByText('1 mes')).toBeInTheDocument()
  })

  it('renders "3 meses" for three-row data', () => {
    render(<TablaConsumo data={[makeKPI(1), makeKPI(2), makeKPI(3)]} />)
    expect(screen.getByText('3 meses')).toBeInTheDocument()
  })

  it('renders accessible table with aria-label', () => {
    render(<TablaConsumo data={[makeKPI(1)]} />)
    expect(
      screen.getByRole('table', { name: /detalle mensual/i })
    ).toBeInTheDocument()
  })
})

describe('TablaConsumo contents', () => {
  const textos = (role: 'columnheader' | 'cell') => screen.getAllByRole(role).map(c => c.textContent)

  it('shows the column headers and the per-month values', () => {
    render(<TablaConsumo data={[makeKPI(1), makeKPI(2)]} />)
    expect(textos('columnheader').slice(0, 8)).toEqual(['Mes', 'HC kWh', 'HP kWh', 'Total kWh', '€ HC', '€ HP', '€ Total', 'HC / HP'])
    expect(textos('cell')).toEqual(expect.arrayContaining(['100,00', '200,00', '300,00']))
  })

  it('totals the year in the footer', () => {
    render(<TablaConsumo data={[makeKPI(1), makeKPI(2)]} />)
    expect(textos('cell')).toEqual(expect.arrayContaining(['200,00', '400,00', '600,00']))
  })

  it('the open month shows "en curso" in the variation column instead of a percentage', () => {
    render(<TablaConsumo data={[makeKPI(1), makeKPI(2), makeKPI(3)]} mesEnCurso={3} />)
    expect(screen.getAllByText('en curso')).toHaveLength(1)
  })
})
