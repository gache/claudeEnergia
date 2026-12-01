import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ErrorPage from '@/app/error'
import GlobalError from '@/app/global-error'
import NotFound from '@/app/not-found'

describe('error pages', () => {
  beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}) })

  it('error.tsx explains the problem and retries with reset()', () => {
    const reset = vi.fn()
    render(<ErrorPage error={new Error('boom')} reset={reset} />)
    expect(screen.getByRole('heading', { name: /algo ha fallado/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(reset).toHaveBeenCalledTimes(1)
  })

  it('error.tsx tells the user their saved data is safe and offers a way home', () => {
    render(<ErrorPage error={new Error('boom')} reset={() => {}} />)
    expect(screen.getByText(/tus datos guardados no se han perdido/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /ir al dashboard/i })).toHaveAttribute('href', '/')
  })

  it('error.tsx reports the error to the console', () => {
    const error = new Error('boom')
    render(<ErrorPage error={error} reset={() => {}} />)
    expect(console.error).toHaveBeenCalledWith(error)
  })

  it('global-error.tsx renders its own page and can retry', () => {
    const reset = vi.fn()
    // <html> dentro de <div> genera un aviso de React en el test; no afecta a lo comprobado
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<GlobalError error={new Error('boom')} reset={reset} />)
    fireEvent.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(reset).toHaveBeenCalled()
  })

  it('not-found.tsx links back to the dashboard', () => {
    render(<NotFound />)
    expect(screen.getByRole('heading', { name: /página no encontrada/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /ir al dashboard/i })).toHaveAttribute('href', '/')
  })
})
