import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import TablaConsumo from '@/components/TablaConsumo'
import { calcularKPI } from '@/lib/data'

const makeKPI = (mes: number) =>
  calcularKPI({ mes, año: 2026, hc: 100, hp: 200 })

describe('TablaConsumo', () => {
  it('no muestra la insignia de meses', () => {
    render(<TablaConsumo data={[makeKPI(1), makeKPI(2), makeKPI(3)]} />)
    expect(screen.queryByText(/\d+ mes/)).toBeNull()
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

describe('TablaConsumo con varios años', () => {
  const kpi = (año: number, mes: number, hc: number) => calcularKPI({ mes, año, hc, hp: 100 })
  const datos = [kpi(2025, 11, 100), kpi(2025, 12, 200), kpi(2026, 1, 300)]
  const celdas = () => screen.getAllByRole('cell').map(c => c.textContent).join('|')

  it('ofrece un botón por año y empieza en el año en curso', () => {
    render(<TablaConsumo data={datos} añoEnCurso={2026} />)
    expect(screen.getByRole('button', { name: '2026' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '2025' })).toHaveAttribute('aria-pressed', 'false')
    expect(celdas()).toContain('EneHC')
  })

  it('al pulsar un año muestra solo la tabla de ese año', () => {
    render(<TablaConsumo data={datos} añoEnCurso={2026} />)
    fireEvent.click(screen.getByRole('button', { name: '2025' }))
    expect(celdas()).toContain('NovHC')
    expect(celdas()).not.toContain('EneHC')
  })

  it('la variación de enero se calcula contra diciembre del año anterior', () => {
    render(<TablaConsumo data={datos} añoEnCurso={2026} />)
    expect(celdas()).toMatch(/▲\s*33,3%/)
  })

  it('con un solo año no muestra selector', () => {
    render(<TablaConsumo data={[kpi(2026, 1, 1)]} />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('al cambiar de año las filas se renuevan con un fundido', () => {
    render(<TablaConsumo data={datos} añoEnCurso={2026} />)
    const antes = document.querySelector('tbody')!
    expect(antes.className).toContain('animate-aparecer')
    fireEvent.click(screen.getByRole('button', { name: '2025' }))
    const despues = document.querySelector('tbody')!
    expect(despues).not.toBe(antes)
    expect(despues.className).toContain('animate-aparecer')
  })
})
