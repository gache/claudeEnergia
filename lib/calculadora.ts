export type Tarifa = { hc: number; hp: number };
export type Consumo = { hc: number; hp: number };

export const costo = (c: Consumo, t: Tarifa) => c.hc * t.hc + c.hp * t.hp;

/** Qué pasaría si `kwh` de HP se consumieran en HC (nunca más que el HP disponible). */
export function desplazarCarga(c: Consumo, t: Tarifa, kwh: number) {
  const movido = Math.min(kwh, c.hp);
  const nuevo = { hc: c.hc + movido, hp: c.hp - movido };
  const costoActual = costo(c, t);
  const costoNuevo = costo(nuevo, t);
  return { ...nuevo, costoActual, costo: costoNuevo, ahorro: costoActual - costoNuevo, diferencia: costoNuevo - costoActual };
}

/** Coste del mismo consumo con otra tarifa. diferencia < 0 = se ahorra. */
export function simularTarifa(c: Consumo, actual: Tarifa, simulada: Tarifa) {
  const costoActual = costo(c, actual);
  const costoSimulado = costo(c, simulada);
  return { costoActual, costo: costoSimulado, diferencia: costoSimulado - costoActual };
}

export type Tendencia = "ahorro" | "extra" | "igual";

export const tendencia = (diferencia: number): Tendencia =>
  diferencia < 0 ? "ahorro" : diferencia > 0 ? "extra" : "igual";

/** Cuántas veces cuesta HP respecto a HC; null si no hay precio HC. */
export const ratioHPHC = (t: Tarifa): number | null => (t.hc > 0 ? t.hp / t.hc : null);

/** Estimación anual a partir de un importe mensual. */
export const anualizar = (mensual: number): number => mensual * 12;
