import { TARIFA_HC, TARIFA_HP } from "./data";

type ConFecha = { año: number; mes: number };

/** Orden cronológico (más antiguo primero). */
export const porFecha = (a: ConFecha, b: ConFecha) => (a.año !== b.año ? a.año - b.año : a.mes - b.mes);

/** Sustituye el elemento del mismo año+mes o lo añade manteniendo el orden por fecha. */
export function reemplazarOAñadir<T extends ConFecha>(lista: T[], item: T): T[] {
  const i = lista.findIndex(x => x.año === item.año && x.mes === item.mes);
  if (i < 0) return [...lista, item].sort(porFecha);
  const copia = [...lista];
  copia[i] = item;
  return copia;
}

/** Tarifa aplicable a un mes: la más reciente que empezó en ese mes o antes; si no hay, la de por defecto. */
export function tarifaVigente(tarifas: (ConFecha & { hc: number; hp: number })[], año: number, mes: number) {
  const vigente = tarifas.filter(t => porFecha(t, { año, mes }) <= 0).sort(porFecha).at(-1);
  return vigente ? { hc: vigente.hc, hp: vigente.hp } : { hc: TARIFA_HC, hp: TARIFA_HP };
}
