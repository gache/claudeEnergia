import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import DonutHCHP from '@/components/DonutHCHP'

// Recharts' ResponsiveContainer needs ResizeObserver, which jsdom lacks.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver

const paragraphWithText = (text: string) => (_: string, el: Element | null) =>
  el?.tagName === 'P' && el.textContent === text

describe('DonutHCHP', () => {
  it('shows HC and HP percentages with one decimal and their amounts', () => {
    render(<DonutHCHP hcPct={37.5} hpPct={62.5} hcKwh={150} hpKwh={250} total={400} />)
    expect(screen.getByText(paragraphWithText('37.5%'))).toBeInTheDocument()
    expect(screen.getByText(paragraphWithText('62.5%'))).toBeInTheDocument()
    expect(screen.getByText('150 kWh')).toBeInTheDocument()
    expect(screen.getByText('250 kWh')).toBeInTheDocument()
  })

  it('uses the given unit and decimals, and shows the total in the centre', () => {
    render(<DonutHCHP hcPct={40} hpPct={60} hcKwh={12.345} hpKwh={18.5} total={30.845} unit="€" decimals={2} totalDecimals={0} showUnitInline />)
    expect(screen.getByText('12.35 €')).toBeInTheDocument()
    expect(screen.getByText('18.50 €')).toBeInTheDocument()
    expect(screen.getByText('31€')).toBeInTheDocument()
    expect(screen.getByText('total')).toBeInTheDocument()
  })

  it('labels the centre with the unit when it is not inline', () => {
    render(<DonutHCHP hcPct={50} hpPct={50} hcKwh={1} hpKwh={1} total={2} />)
    expect(screen.getByText('kWh total')).toBeInTheDocument()
  })
})
