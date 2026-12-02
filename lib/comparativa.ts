import { KPIMensual, porMes } from "./data";
import { variacion } from "./proyeccion";
import { esMesEnCurso } from "./dashboard";
import { conSigno, flecha } from "./formato";

export type FilaComparativa = {
  mes: number;
  total1: number; total2: number;
  costo1: number; costo2: number;
  hc1: number; hc2: number;
  hp1: number; hp2: number;
  varTotal: number | null;
  varCosto: number | null;
  varHC: number | null;
  varHP: number | null;
  /** Mes en curso: sus datos son parciales. */
  parcial: boolean;
};

export type MesDestacado = { mes: number; v: number };

/** Resumen de los meses que tienen datos en ambos años. */
export type ResumenComparativa = {
  meses: number;
  /** Medias de las variaciones mensuales (%); un mes sin base cuenta como 0. */
  varTotal: number; varCosto: number; varHC: number; varHP: number;
  total1: number; total2: number;
  costo1: number; costo2: number;
  /** costo1 − costo2: positivo = ahorro */
  ahorro: number;
  mejorMes: MesDestacado;
  peorMes: MesDestacado;
};

function fila(d2: KPIMensual, d1: KPIMensual | undefined, parcial: boolean): FilaComparativa {
  const f = {
    mes: d2.mes,
    total1: d1?.total ?? 0, total2: d2.total,
    costo1: d1?.costoTotal ?? 0, costo2: d2.costoTotal,
    hc1: d1?.hc ?? 0, hc2: d2.hc,
    hp1: d1?.hp ?? 0, hp2: d2.hp,
    parcial,
  };
  return {
    ...f,
    varTotal: variacion(f.total2, f.total1),
    varCosto: variacion(f.costo2, f.costo1),
    varHC: variacion(f.hc2, f.hc1),
    varHP: variacion(f.hp2, f.hp1),
  };
}

const suma = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const media = (xs: (number | null)[]) => suma(xs.map(x => x ?? 0)) / xs.length;

function resumir(pares: FilaComparativa[]): ResumenComparativa | null {
  if (pares.length === 0) return null;
  const porVariacion = pares
    .map(f => ({ mes: f.mes, v: f.varTotal as number }))
    .sort((a, b) => a.v - b.v);
  const costo1 = suma(pares.map(f => f.costo1));
  const costo2 = suma(pares.map(f => f.costo2));
  return {
    meses: pares.length,
    varTotal: media(pares.map(f => f.varTotal)),
    varCosto: media(pares.map(f => f.varCosto)),
    varHC: media(pares.map(f => f.varHC)),
    varHP: media(pares.map(f => f.varHP)),
    total1: suma(pares.map(f => f.total1)),
    total2: suma(pares.map(f => f.total2)),
    costo1, costo2,
    ahorro: costo1 - costo2,
    mejorMes: porVariacion[0],
    peorMes: porVariacion[porVariacion.length - 1],
  };
}

/** Compara mes a mes el año `comparado` con el año `base`. */
export function compararAños(base: KPIMensual[], comparado: KPIMensual[], hoy?: { año: number; mes: number }) {
  const basePorMes = porMes(base);
  const filas = comparado.map(d2 => fila(d2, basePorMes.get(d2.mes), hoy !== undefined && esMesEnCurso(d2.año, d2.mes, hoy)));
  // El mes en curso se muestra en la tabla, pero no entra en medias, totales ni en "mejor/peor mes".
  return { filas, resumen: resumir(filas.filter(f => f.total1 > 0 && !f.parcial)) };
}

/** "▲ +3.2%" / "▼ -3.2%" / "▬ 0.0%" */
export const variacionConFlecha = (v: number): string => `${flecha(v)} ${formatearVariacion(v)}`;

/** "+3.2%" / "-3.2%" / "0.0%" */
export function formatearVariacion(v: number): string {
  return `${conSigno(v, 1)}%`;
}
