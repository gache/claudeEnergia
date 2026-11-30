import { KPIMensual } from "./data";

/** Variación porcentual frente al valor anterior; null si no hay base. */
export function variacion(actual: number, anterior: number | undefined): number | null {
  if (!anterior) return null;
  return ((actual - anterior) / anterior) * 100;
}

/** Variación porcentual redondeada frente al valor anterior; undefined si no hay base. */
export function variacionPct(actual: number, anterior: number | undefined): number | undefined {
  const v = variacion(actual, anterior);
  return v === null ? undefined : Math.round(v);
}

export type TotalesEnergia = { kwh: number; hc: number; hp: number; costo: number };

export type ProyeccionAnual = {
  mesesRestantes: number;
  /** true si algún mes restante se estima con el dato real del año anterior */
  usaAñoAnterior: boolean;
  acumulado: TotalesEnergia;
  restante: TotalesEnergia;
  total: TotalesEnergia;
};

const ZERO: TotalesEnergia = { kwh: 0, hc: 0, hp: 0, costo: 0 };

const totalesDe = (k: KPIMensual): TotalesEnergia =>
  ({ kwh: k.total, hc: k.hc, hp: k.hp, costo: k.costoTotal });

const sumar = (a: TotalesEnergia, b: TotalesEnergia): TotalesEnergia =>
  ({ kwh: a.kwh + b.kwh, hc: a.hc + b.hc, hp: a.hp + b.hp, costo: a.costo + b.costo });

const dividir = (t: TotalesEnergia, n: number): TotalesEnergia =>
  ({ kwh: t.kwh / n, hc: t.hc / n, hp: t.hp / n, costo: t.costo / n });

/**
 * Estima el cierre del año a partir de los meses ya registrados (hasta `mes`).
 * Cada mes restante usa el dato real del año anterior si existe; si no, la media del año en curso.
 * Devuelve null si no hay datos o si no quedan meses.
 */
export function proyectarAño(
  acumulados: KPIMensual[],
  añoAnterior: KPIMensual[],
  mes: number,
): ProyeccionAnual | null {
  const mesesRestantes = Array.from({ length: 12 - mes }, (_, i) => mes + 1 + i);
  if (acumulados.length === 0 || mesesRestantes.length === 0) return null;

  const acumulado = acumulados.map(totalesDe).reduce(sumar, ZERO);
  const media = dividir(acumulado, acumulados.length);
  const anteriorPorMes = new Map(añoAnterior.map(k => [k.mes, k]));

  const restante = mesesRestantes
    .map(m => { const k = anteriorPorMes.get(m); return k ? totalesDe(k) : media; })
    .reduce(sumar, ZERO);

  return {
    mesesRestantes: mesesRestantes.length,
    usaAñoAnterior: mesesRestantes.some(m => anteriorPorMes.has(m)),
    acumulado,
    restante,
    total: sumar(acumulado, restante),
  };
}
