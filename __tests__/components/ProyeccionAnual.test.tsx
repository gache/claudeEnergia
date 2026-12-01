import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ProyeccionAnual from '@/components/ProyeccionAnual'
import { proyectarAño } from '@/lib/proyeccion'
import { calcularKPI } from '@/lib/data'

const kpi = (mes: number, hc: number, hp: number) => calcularKPI({ mes, año: 2026, hc, hp })

describe('ProyeccionAnual', () => {
  it('mid-year it is an estimate with the months left', () => {
    render(<ProyeccionAnual proyeccion={proyectarAño([kpi(1, 100, 100)], [], 1)!} año={2026} />)
    expect(screen.getByRole('heading', { name: 'Estimado 2026' })).toBeInTheDocument()
    expect(screen.getByText(/11m restantes/)).toBeInTheDocument()
  })

  it('in December it shows the year total, with no "+ ~0" remainder', () => {
    render(<ProyeccionAnual proyeccion={proyectarAño([kpi(11, 10, 20), kpi(12, 5, 5)], [], 12)!} año={2026} />)
    expect(screen.getByRole('heading', { name: 'Total 2026' })).toBeInTheDocument()
    expect(screen.getByText('año completo')).toBeInTheDocument()
    expect(screen.getByText('40', { exact: false })).toBeInTheDocument()
    expect(screen.queryByText(/\+ ~/)).not.toBeInTheDocument()
    expect(screen.queryByText(/restantes/)).not.toBeInTheDocument()
  })
})
