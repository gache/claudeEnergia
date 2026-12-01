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

/** Lo que cuestan `kwh` a su precio y al de la otra franja. diferencia > 0 = en la otra franja saldría más caro. */
const aOtroPrecio = (kwh: number, propio: number, otro: number) => ({
  kwh, actual: kwh * propio, enOtra: kwh * otro, diferencia: kwh * (otro - propio),
});

/** El mismo consumo de cada franja valorado al precio de la otra: HC a precio HP y HP a precio HC. */
export const aOtraFranja = (c: Consumo, t: Tarifa) => ({
  hc: aOtroPrecio(c.hc, t.hc, t.hp),
  hp: aOtroPrecio(c.hp, t.hp, t.hc),
});

type MesConTarifa = { hc: number; hp: number; tarifaHC: number; tarifaHP: number };
export type Comparacion = ReturnType<typeof aOtraFranja>;

/** `aOtraFranja` de varios meses sumados; cada mes con su propia tarifa. */
export function aOtraFranjaAnual(meses: MesConTarifa[]): Comparacion {
  const suma = (banda: "hc" | "hp") =>
    meses.map(m => aOtraFranja({ hc: m.hc, hp: m.hp }, { hc: m.tarifaHC, hp: m.tarifaHP })[banda])
      .reduce((a, b) => ({ kwh: a.kwh + b.kwh, actual: a.actual + b.actual, enOtra: a.enOtra + b.enOtra, diferencia: a.diferencia + b.diferencia }),
        { kwh: 0, actual: 0, enOtra: 0, diferencia: 0 });
  return { hc: suma("hc"), hp: suma("hp") };
}

/**
 * El mismo consumo en tres escenarios: como fue, todo a precio HP y todo a precio HC.
 * `ahorrado` = lo que se evitó pagar por consumir en HC; `potencial` = lo que aún se ahorraría pasando el HP a HC.
 */
export function escenarios(c: Comparacion) {
  const actual = c.hc.actual + c.hp.actual;
  const todoHP = c.hc.enOtra + c.hp.actual;
  const todoHC = c.hc.actual + c.hp.enOtra;
  return { actual, todoHP, todoHC, ahorrado: todoHP - actual, potencial: actual - todoHC };
}

export type Tendencia = "ahorro" | "extra" | "igual";

export const tendencia = (diferencia: number): Tendencia =>
  diferencia < 0 ? "ahorro" : diferencia > 0 ? "extra" : "igual";

/** Cuántas veces cuesta HP respecto a HC; null si no hay precio HC. */
export const ratioHPHC = (t: Tarifa): number | null => (t.hc > 0 ? t.hp / t.hc : null);

/** Estimación anual a partir de un importe mensual. */
export const anualizar = (mensual: number): number => mensual * 12;
