import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

function fuentes(dir: string): string[] {
  return readdirSync(dir).flatMap(f => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? fuentes(p) : /\.tsx$/.test(f) ? [p] : []
  })
}

describe('formato de cifras', () => {
  it('la interfaz escribe los números con lib/formato (1.263,42), no con toFixed', () => {
    const sueltos = [...fuentes('app'), ...fuentes('components')].flatMap(f =>
      readFileSync(f, 'utf8').split('\n').flatMap((linea, i) =>
        // toFixed solo para redondear antes de calcular (parseFloat) o para enteros (toFixed(0))
        /\.toFixed\(/.test(linea) && !/parseFloat\(|toFixed\(0\)/.test(linea) ? [`${f}:${i + 1}`] : []))
    expect(sueltos).toEqual([])
  })
})
