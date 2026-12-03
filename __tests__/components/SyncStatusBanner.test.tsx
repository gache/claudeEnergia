import { describe, it, expect, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import SyncStatusBanner from '@/components/SyncStatusBanner'

const { mockSyncStatus } = vi.hoisted(() => ({
  mockSyncStatus: { value: 'ok' as 'ok' | 'error' | 'loading' | 'pending' },
}))

vi.mock('@/lib/EnergyContext', () => ({
  useEnergy: () => ({
    syncStatus: mockSyncStatus.value,
    registros: [], tarifas: [],
    addOrUpdate: vi.fn(), removeRegistro: vi.fn(),
    setTarifa: vi.fn(), getTarifa: vi.fn(() => ({ hc: 0.19008, hp: 0.27436 })),
    kpiFor: vi.fn(() => null), getByYear: vi.fn(() => []),
  }),
}))

describe('SyncStatusBanner', () => {
  it('renders nothing when syncStatus is "ok"', () => {
    mockSyncStatus.value = 'ok'
    const { container } = render(<SyncStatusBanner />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing when syncStatus is "loading"', () => {
    mockSyncStatus.value = 'loading'
    const { container } = render(<SyncStatusBanner />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders error banner when syncStatus is "error"', () => {
    mockSyncStatus.value = 'error'
    render(<SyncStatusBanner />)
    expect(screen.getByText(/sin conexión a la nube/i)).toBeInTheDocument()
  })

  it('error banner mentions local save', () => {
    mockSyncStatus.value = 'error'
    render(<SyncStatusBanner />)
    expect(screen.getByText(/localmente/i)).toBeInTheDocument()
  })

  it('shows a discreet "pending" notice while changes are not yet in the cloud', () => {
    mockSyncStatus.value = 'pending'
    render(<SyncStatusBanner />)
    expect(screen.getByRole('status')).toHaveTextContent(/guardando en la nube/i)
  })

  it('confirms "guardado" for a moment once the pending changes are uploaded, then disappears', () => {
    vi.useFakeTimers()
    mockSyncStatus.value = 'pending'
    const { rerender, container } = render(<SyncStatusBanner />)
    mockSyncStatus.value = 'ok'
    rerender(<SyncStatusBanner />)
    expect(screen.getByRole('status')).toHaveTextContent(/guardado en la nube/i)
    act(() => { vi.advanceTimersByTime(3000) })
    expect(container).toBeEmptyDOMElement()
    vi.useRealTimers()
  })
})
