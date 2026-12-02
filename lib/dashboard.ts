import { KPIMensual, acumularKPIs } from "./data";

export type Modo = "mes" | "acum";

export type ResumenPeriodo = {
  /** Periodo mostrado: el mes, o enero..mes sumado (conserva mes/año/tarifas del mes seleccionado). */
  actual: KPIMensual;
  /** Mismo periodo del año anterior, o null si no hay datos. */
  previo: KPIMensual | null;
  /** Enero..mes frente al año anterior, sea cual sea el modo. Positivo = ahorro. */
  ahorro: { kwh: number; eur: number } | null;
  /** Meses de enero al seleccionado con datos en el año en curso. */
  hastaMes: KPIMensual[];
};

/** Qué enseña el dashboard para un mes y un modo. null si el mes no tiene datos. */
export function resumenPeriodo({ modo, mes, año, anterior, cierre = mes }: {
  modo: Modo; mes: number; año: KPIMensual[]; anterior: KPIMensual[];
  /** Último mes completo: el ahorro acumulado solo cuenta hasta él (el mes en curso no se puede comparar). */
  cierre?: number;
}): ResumenPeriodo | null {
  const delMes = año.find(k => k.mes === mes);
  if (!delMes) return null;

  const hastaMes = año.filter(k => k.mes <= mes);
  const previoHastaMes = anterior.filter(k => k.mes <= mes);
  const hayPrevio = previoHastaMes.length > 0;

  const sumado = (ks: KPIMensual[]): KPIMensual => ({ ...delMes, ...acumularKPIs(ks) });
  const actual = modo === "mes" ? delMes : sumado(hastaMes);
  const previo = modo === "mes"
    ? anterior.find(k => k.mes === mes) ?? null
    : hayPrevio ? sumado(previoHastaMes) : null;

  const acumActual = acumularKPIs(hastaMes.filter(k => k.mes <= cierre));
  const acumPrevio = acumularKPIs(previoHastaMes.filter(k => k.mes <= cierre));
  const ahorro = hayPrevio && cierre > 0
    ? { kwh: acumPrevio.total - acumActual.total, eur: acumPrevio.costoTotal - acumActual.costoTotal }
    : null;

  return { actual, previo, ahorro, hastaMes };
}

/**
 * Último mes del año `año` que ya está completo al mirar hasta `mes`.
 * El mes en curso aún no ha terminado: sus datos son parciales y no sirven para proyectar el año.
 */
export function ultimoMesCerrado({ año, mes, hoy }: { año: number; mes: number; hoy: { año: number; mes: number } }): number {
  return año === hoy.año && mes >= hoy.mes ? hoy.mes - 1 : mes;
}

/** Posición en `kpis` del mes que aún no ha terminado (el de `hoy`); -1 si los datos no lo incluyen. */
export const indiceMesEnCurso = (kpis: KPIMensual[], hoy: { año: number; mes: number }): number =>
  kpis.findIndex(k => k.año === hoy.año && k.mes === hoy.mes);

/** ¿Es `mes` de `año` el mes en curso? Sus datos son parciales y no se comparan con un mes entero. */
export const esMesEnCurso = (año: number, mes: number, hoy: { año: number; mes: number }): boolean =>
  año === hoy.año && mes === hoy.mes;
