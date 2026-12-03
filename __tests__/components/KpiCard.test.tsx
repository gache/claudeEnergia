import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import KpiCard from '@/components/KpiCard'

const tarjeta = (label: string) => screen.getByText(label).closest('[data-kpi]')!

describe('KpiCard: cada tarjeta lleva el color de su franja', () => {
  it.each([
    ['hc', 'Consumo HC', 'hc'],
    ['hp', 'Consumo HP', 'hp'],
    ['violet', 'Consumo Total', 'violet'],
  ] as const)('accent %s tiñe el fondo y el borde', (accent, label, tono) => {
    render(<KpiCard label={label} value={1} unit="kWh" accent={accent} />)
    const c = tarjeta(label)
    expect(c.className).toContain(`border-${tono}-200`)
    expect(c.className).toContain(`to-${tono}-50`)
  })

  it('la tarjeta neutra usa el color de marca', () => {
    render(<KpiCard label="Diferencia" value={1} unit="kWh" accent="brand" />)
    expect(tarjeta('Diferencia').className).toContain('border-brand-200')
  })
})
