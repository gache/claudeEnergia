import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { calcularKPI } from '@/lib/data'
import type { EnergyContextType } from '@/lib/EnergyContext'
import CalculadoraPage from '@/app/calculadora/page'

const { mockKpiFor, mockGetTarifa, mockGetByYear } = vi.hoisted(() => ({
  mockGetByYear: vi.fn<EnergyContextType['getByYear']>(() => []),
  mockKpiFor: vi.fn<EnergyContextType['kpiFor']>(() => null),
  mockGetTarifa: vi.fn(() => ({ hc: 0.19008, hp: 0.27436 })),
}))

vi.mock('@/lib/EnergyContext', () => ({
  useEnergy: () => ({
    kpiFor: mockKpiFor,
    getTarifa: mockGetTarifa,
    registros: [], tarifas: [], syncStatus: 'ok' as const,
    addOrUpdate: vi.fn(), removeRegistro: vi.fn(),
    setTarifa: vi.fn(), getByYear: mockGetByYear,
  }),
}))

describe('CalculadoraPage', () => {
  beforeEach(() => {
    mockKpiFor.mockReturnValue(null)
    mockGetByYear.mockReturnValue([])
    mockGetTarifa.mockReturnValue({ hc: 0.19008, hp: 0.27436 })
  })

  it('renders heading "Calculadora de consumo"', () => {
    render(<CalculadoraPage />)
    expect(screen.getByRole('heading', { name: /calculadora de consumo/i })).toBeInTheDocument()
  })

  it('shows empty-state message before values entered', () => {
    render(<CalculadoraPage />)
    expect(screen.getByText(/introduce valores de consumo/i)).toBeInTheDocument()
  })

  it('shows "Coste actual" section after HC value entered', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    expect(screen.getByText(/coste actual/i)).toBeInTheDocument()
  })

  it('shows load button when existing data available', () => {
    const existing = calcularKPI({ mes: 1, año: 2026, hc: 80, hp: 120 })
    mockKpiFor.mockReturnValue(existing)
    render(<CalculadoraPage />)
    expect(screen.getByRole('button', { name: /cargar datos de/i })).toBeInTheDocument()
  })

  it('loads existing HC/HP when load button clicked', () => {
    const existing = calcularKPI({ mes: 1, año: 2026, hc: 80, hp: 120 })
    mockKpiFor.mockReturnValue(existing)
    render(<CalculadoraPage />)
    fireEvent.click(screen.getByRole('button', { name: /cargar datos de/i }))
    // After loading, Coste actual section should appear
    expect(screen.getByText(/coste actual/i)).toBeInTheDocument()
  })

  it('shows load shift simulator when HP > 0', () => {
    render(<CalculadoraPage />)
    const inputs = screen.getAllByRole('spinbutton')
    fireEvent.change(inputs[0], { target: { value: '100' } })
    fireEvent.change(inputs[1], { target: { value: '200' } })
    expect(screen.getByText(/desplazamiento de carga/i)).toBeInTheDocument()
  })

  it('does not show load shift simulator when HP = 0', () => {
    render(<CalculadoraPage />)
    const inputs = screen.getAllByRole('spinbutton')
    fireEvent.change(inputs[0], { target: { value: '100' } })
    expect(screen.queryByText(/desplazamiento de carga/i)).not.toBeInTheDocument()
  })

  it('shows tariff simulator section when values entered', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    expect(screen.getByText(/simulador de tarifas alternativas/i)).toBeInTheDocument()
  })

  it('compares each band with the other one in a table', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    fireEvent.change(screen.getAllByRole('spinbutton')[1], { target: { value: '40' } })
    const tabla = screen.getByRole('table', { name: /comparación hc y hp/i })
    const celdas = Array.from(tabla.querySelectorAll('tbody tr')).map(f => Array.from(f.querySelectorAll('td,th')).map(c => c.textContent))
    // HC: 100 kWh = 19.008 €; a precio HP = 27.436 € (+8.428 €)
    expect(celdas[0]).toEqual(['HC · 100 kWh', '19,01 €', '27,44 €', '+8,43 €'])
    // HP: 40 kWh = 10.974 €; a precio HC = 7.603 € (-3.371 €)
    expect(celdas[1]).toEqual(['HP · 40 kWh', '10,97 €', '7,60 €', '-3,37 €'])
    // Total actual
    expect(celdas[2][0]).toBe('Total · 140 kWh')
    expect(celdas[2][1]).toBe('29,98 €')
  })

  it('says in one sentence what the main band would cost at the other price', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    fireEvent.change(screen.getAllByRole('spinbutton')[1], { target: { value: '40' } })
    const frase = screen.getByTestId('conclusion')
    expect(frase).toHaveTextContent('Tus 100 kWh de HC')
    expect(frase).toHaveTextContent('27,44 € a precio HP')
    expect(frase).toHaveTextContent('8,43 € más')
  })

  it('keeps load shift and the tariff simulator folded under "Más simulaciones"', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    fireEvent.change(screen.getAllByRole('spinbutton')[1], { target: { value: '40' } })
    const resumen = screen.getByText(/más simulaciones/i)
    const detalle = resumen.closest('details')!
    expect(detalle).not.toHaveAttribute('open')
    expect(detalle).toContainElement(screen.getByText(/simulador de tarifas alternativas/i))
    expect(detalle).toContainElement(screen.getByText(/desplazamiento de carga/i))
  })

  describe('whole year', () => {
    const año = [
      calcularKPI({ mes: 1, año: 2026, hc: 100, hp: 50 }, { hc: 0.2, hp: 0.3 }),
      calcularKPI({ mes: 2, año: 2026, hc: 100, hp: 50 }, { hc: 0.1, hp: 0.4 }),
    ]

    it('loads the year and shows how much using HC saved against paying everything at HP', () => {
      mockGetByYear.mockReturnValue(año)
      render(<CalculadoraPage />)
      fireEvent.click(screen.getByRole('button', { name: /año completo/i }))
      const tabla = screen.getByRole('table', { name: /comparación hc y hp/i })
      const filas = Array.from(tabla.querySelectorAll('tbody tr')).map(f => Array.from(f.querySelectorAll('td,th')).map(c => c.textContent))
      expect(filas[0]).toEqual(['HC · 200 kWh', '30,00 €', '70,00 €', '+40,00 €'])
      const ahorro = screen.getByTestId('ahorro-anual')
      // already saved: 105 € (all at HP) - 65 € paid = 40 €, 38,1 % of 105
      expect(ahorro).toHaveTextContent('Ya ahorraste')
      expect(ahorro).toHaveTextContent('40,00 €')
      expect(ahorro).toHaveTextContent('38,1 %')
      // could still save: 65 € paid - 45 € (all at HC) = 20 €
      expect(ahorro).toHaveTextContent('Aún podrías ahorrar')
      expect(ahorro).toHaveTextContent('20,00 €')
      expect(ahorro).toHaveTextContent('Pagaste')
      // the year view does not repeat the same figure in a sentence
      expect(screen.queryByTestId('conclusion')).not.toBeInTheDocument()
    })

    it('hides the manual kWh inputs while the year is loaded', () => {
      mockGetByYear.mockReturnValue(año)
      render(<CalculadoraPage />)
      fireEvent.click(screen.getByRole('button', { name: /año completo/i }))
      expect(screen.queryAllByRole('spinbutton')).toHaveLength(0)
    })

    it('says so when the year has no records', () => {
      render(<CalculadoraPage />)
      fireEvent.click(screen.getByRole('button', { name: /año completo/i }))
      expect(screen.getByText(/no hay registros/i)).toBeInTheDocument()
    })
  })

  it('shows inline HC cost preview when HC value entered', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    // 100 * 0.19008 = 19.008
    expect(screen.getByText(/→ 19\.008 €/)).toBeInTheDocument()
  })

  it('shows inline HP cost preview when HP value entered', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    fireEvent.change(screen.getAllByRole('spinbutton')[1], { target: { value: '200' } })
    // 200 * 0.27436 = 54.872
    expect(screen.getByText(/→ 54\.872 €/)).toBeInTheDocument()
  })

  it('shows "Sin ahorro" when shift slider is at 0 with HP > 0', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    fireEvent.change(screen.getAllByRole('spinbutton')[1], { target: { value: '200' } })
    // shift defaults to 0 → ahorro = 0
    expect(screen.getByText(/sin ahorro/i)).toBeInTheDocument()
  })

  it('shows "Ahorro estimado" when shift slider > 0', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    fireEvent.change(screen.getAllByRole('spinbutton')[1], { target: { value: '200' } })
    fireEvent.change(screen.getByRole('slider'), { target: { value: '50' } })
    expect(screen.getByText(/ahorro estimado/i)).toBeInTheDocument()
  })

  it('shows annual savings estimate in shift section when ahorro > 0', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    fireEvent.change(screen.getAllByRole('spinbutton')[1], { target: { value: '200' } })
    fireEvent.change(screen.getByRole('slider'), { target: { value: '50' } })
    expect(screen.getAllByText(/anual estimado/i).length).toBeGreaterThan(0)
  })

  it('tariff simulator shows "Sin diferencia" when simulated tariffs equal current', () => {
    render(<CalculadoraPage />)
    // Enter HC only (HP=0 so shift section hidden, no conflict)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    // Default simHCRate and simHPRate match current tariff → difTarifa = 0
    expect(screen.getByText(/sin diferencia/i)).toBeInTheDocument()
  })

  it('month selector is labelled and drives the tariff lookup', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getByLabelText('Mes'), { target: { value: '2' } })
    expect(mockGetTarifa).toHaveBeenLastCalledWith(expect.any(Number), 2)
  })

  it('marks a negative kWh as invalid, like the registration form', () => {
    render(<CalculadoraPage />)
    const hc = screen.getAllByRole('spinbutton')[0]
    fireEvent.change(hc, { target: { value: '-5' } })
    expect(hc).toHaveAttribute('aria-invalid', 'true')
  })

  it('shift simulator warns of an extra cost when HC is dearer than HP', () => {
    mockGetTarifa.mockReturnValue({ hc: 0.3, hp: 0.2 })
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    fireEvent.change(screen.getAllByRole('spinbutton')[1], { target: { value: '200' } })
    fireEvent.change(screen.getByRole('slider'), { target: { value: '50' } })
    expect(screen.getByText('Coste adicional')).toBeInTheDocument()
    expect(screen.getByText('+5.000 €')).toBeInTheDocument()
  })

  it('tariff simulator starts from the selected month tariff, not the default one', () => {
    mockGetTarifa.mockReturnValue({ hc: 0.15, hp: 0.22 })
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    expect(screen.getByText(/sin diferencia/i)).toBeInTheDocument()
  })

  it('shift simulator: moving 50 kWh saves 50 × (HP − HC) per month', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    fireEvent.change(screen.getAllByRole('spinbutton')[1], { target: { value: '200' } })
    fireEvent.change(screen.getByRole('slider'), { target: { value: '50' } })
    // 50 × (0.27436 − 0.19008) = 4.214 € → 50.57 €/año
    expect(screen.getByText('-4.214 €')).toBeInTheDocument()
    expect(screen.getByText('-50.57 €')).toBeInTheDocument()
    // HC 100 + 50 y HP 200 − 50 → ambos resultantes en 150
    expect(screen.getAllByText('150.000')).toHaveLength(2)
  })

  it('tariff simulator shows the signed monthly and yearly difference', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    fireEvent.change(screen.getAllByRole('spinbutton')[2], { target: { value: '0.29008' } })
    expect(screen.getByText('+10.000 €')).toBeInTheDocument()
    expect(screen.getByText('+120.00 €')).toBeInTheDocument()
  })

  it('tariff simulator shows "Ahorro con tarifa simulada" when sim tariff is lower', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    // inputs: [HC, HP, simHC, simHP] — set simHC lower than 0.19008
    fireEvent.change(screen.getAllByRole('spinbutton')[2], { target: { value: '0.10' } })
    expect(screen.getByText(/ahorro con tarifa simulada/i)).toBeInTheDocument()
  })

  it('tariff simulator shows "Coste adicional" when sim tariff is higher', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    // Set simHC higher than 0.19008
    fireEvent.change(screen.getAllByRole('spinbutton')[2], { target: { value: '0.50' } })
    expect(screen.getByText(/coste adicional/i)).toBeInTheDocument()
  })

  it('tariff simulator shows annual estimate when tariffs differ', () => {
    render(<CalculadoraPage />)
    fireEvent.change(screen.getAllByRole('spinbutton')[0], { target: { value: '100' } })
    fireEvent.change(screen.getAllByRole('spinbutton')[2], { target: { value: '0.10' } })
    expect(screen.getAllByText(/anual estimado/i).length).toBeGreaterThan(0)
  })

  it('loads data from empty-state card load button', () => {
    const existing = calcularKPI({ mes: 1, año: 2026, hc: 80, hp: 0 })
    mockKpiFor.mockReturnValue(existing)
    render(<CalculadoraPage />)
    // Empty state has simpler load button "Cargar Ene 2026"
    const loadBtns = screen.getAllByRole('button', { name: /cargar/i })
    // Click the one without "datos de" (the empty-state one)
    const emptyStateBtn = loadBtns.find(b => !/datos de/i.test(b.textContent || ''))
    expect(emptyStateBtn).toBeDefined()
    fireEvent.click(emptyStateBtn!)
    expect(screen.getByText(/coste actual/i)).toBeInTheDocument()
  })
})
