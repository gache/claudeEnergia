import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

/** Fuentes de la interfaz: lo que el usuario ve. */
function fuentes(dir: string): string[] {
  return readdirSync(dir).flatMap(f => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? fuentes(p) : /\.(tsx|css)$/.test(f) ? [p] : []
  })
}
const ARCHIVOS = [...fuentes('app'), ...fuentes('components')]

/** Líneas donde aparece alguna de las clases prohibidas, "archivo:línea clase". */
function infracciones(prohibidas: RegExp, permitidos: RegExp[] = []): string[] {
  return ARCHIVOS.filter(f => !permitidos.some(p => p.test(f))).flatMap(f =>
    readFileSync(f, 'utf8').split('\n').flatMap((linea, i) => {
      if (/cursor-not-allowed|disabled:/.test(linea)) return []  // un control desactivado se ve apagado a propósito
      const m = linea.match(prohibidas)
      return m ? [`${f}:${i + 1} ${m[0]}`] : []
    }))
}

// Superficies oscuras: ahí el gris claro SÍ contrasta.
const SUPERFICIE_OSCURA = [/Navbar\.tsx$/, /TarifasPanel\.tsx$/, /ProtectedLayout\.tsx$/]

describe('paleta', () => {
  it('el texto sobre fondo claro tiene contraste suficiente (WCAG AA 4.5)', () => {
    // slate-300/400, hc/hp-400, hc/hp-500 y savings-500 quedan por debajo de 4.5 sobre blanco
    expect(infracciones(/(?:text|placeholder:text)-(?:slate-(?:300|400)|hc-(?:400|500)|hp-(?:400|500)|savings-500)\b/, SUPERFICIE_OSCURA)).toEqual([])
  })

  it('un solo verde (savings) y un solo azul de franja (hc)', () => {
    expect(infracciones(/\b[a-z-]+-(?:emerald|blue)-\d+/)).toEqual([])
  })

  it('el total es violeta: no hay un segundo tono (indigo) salvo el resaltado del mes elegido', () => {
    expect(infracciones(/\b[a-z-]+-indigo-\d+/, [/ComparativaMeses\.tsx$/])).toEqual([])
  })
})
