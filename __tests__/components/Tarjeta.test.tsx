import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Tarjeta from '@/components/ui/Tarjeta'
import { TarjetaAhorro } from '@/components/AhorroAcumulado'
import { Leaf } from 'lucide-react'

const raiz = (texto: string) => screen.getByText(texto).closest('.rounded-2xl')!

describe('Tarjeta con acento', () => {
  it('sin acento es blanca, sin barra de color', () => {
    const { container } = render(<Tarjeta>hola</Tarjeta>)
    expect(raiz('hola').className).toContain('bg-white')
    expect(container.querySelector('[data-barra]')).toBeNull()
  })

  it.each(['hc', 'hp', 'violet', 'savings', 'brand'] as const)('acento %s tiñe borde y fondo y pone barra superior', acento => {
    const { container } = render(<Tarjeta acento={acento}>hola</Tarjeta>)
    const c = raiz('hola')
    expect(c.className).toContain(`border-${acento}-200`)
    expect(c.className).toContain(`to-${acento}-50`)
    expect(container.querySelector('[data-barra]')?.className).toContain(`bg-${acento}-500`)
  })
})

describe('TarjetaAhorro', () => {
  const props = { icono: Leaf, titulo: 'Consumo', decimales: 0, unidad: 'kWh', nota: 'nota' }
  it('verde cuando se ahorra', () => {
    render(<TarjetaAhorro {...props} valor={50} />)
    expect(raiz('Consumo').className).toContain('border-savings-200')
  })
  it('roja cuando se gasta más', () => {
    render(<TarjetaAhorro {...props} valor={-50} />)
    expect(raiz('Consumo').className).toContain('border-hp-200')
  })
})
