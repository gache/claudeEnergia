import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ComparativaMeses from '@/components/ComparativaMeses'
import { calcularKPI } from '@/lib/data'

const k = (mes: number, año: number, hc: number, hp: number) => calcularKPI({ mes, año, hc, hp })

describe('ComparativaMeses', () => {
  it('every variation badge carries an arrow: up when it rose, down when it fell', () => {
    render(<ComparativaMeses meses={[k(1, 2026, 200, 100), k(2, 2026, 50, 50)]} anteriores={[k(1, 2025, 100, 50), k(2, 2025, 100, 100)]} año={2026} mesSeleccionado={2} />)
    expect(screen.getAllByText('▲', { selector: '[aria-hidden="true"]' }).length).toBeGreaterThan(0)
    expect(screen.getAllByText('▼', { selector: '[aria-hidden="true"]' }).length).toBeGreaterThan(0)
  })

  it('the open month says so and shows no variation, while closed months keep theirs', () => {
    render(<ComparativaMeses meses={[k(1, 2026, 200, 100), k(2, 2026, 5, 5)]} anteriores={[k(1, 2025, 100, 50), k(2, 2025, 100, 100)]} año={2026} mesSeleccionado={2} mesEnCurso={2} />)
    expect(screen.getAllByText('en curso')).toHaveLength(1)
    // enero: sube; febrero (en curso): sin flechas
    expect(screen.queryAllByText('▼', { selector: '[aria-hidden="true"]' })).toHaveLength(0)
    expect(screen.getAllByText('▲', { selector: '[aria-hidden="true"]' }).length).toBeGreaterThan(0)
  })

  it('the bars grow from zero when the card appears', () => {
    const { container } = render(<ComparativaMeses meses={[k(1, 2026, 200, 100)]} anteriores={[k(1, 2025, 100, 50)]} año={2026} mesSeleccionado={1} />)
    // HC, HP y total del mes, más la barra gris del año anterior de cada uno
    expect(container.querySelectorAll('.animate-crecer')).toHaveLength(6)
  })
})
