import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ChartSkeleton from '@/components/ChartSkeleton'
import TableSkeleton from '@/components/TableSkeleton'

describe('ChartSkeleton', () => {
  it('renders without error', () => {
    const { container } = render(<ChartSkeleton />)
    expect(container.firstChild).toBeInTheDocument()
  })

  it('renders 5 bar placeholders', () => {
    const { container } = render(<ChartSkeleton />)
    // 5 bar divs inside the flex container
    const bars = container.querySelectorAll('.flex-1.bg-gradient-to-t')
    expect(bars).toHaveLength(5)
  })
})

describe('TableSkeleton', () => {
  it('renders a table element', () => {
    render(<TableSkeleton />)
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('renders 5 body rows by default', () => {
    const { container } = render(<TableSkeleton />)
    const rows = container.querySelectorAll('tbody tr')
    expect(rows).toHaveLength(5)
  })

  it('renders custom number of body rows', () => {
    const { container } = render(<TableSkeleton rows={3} />)
    const rows = container.querySelectorAll('tbody tr')
    expect(rows).toHaveLength(3)
  })
})
