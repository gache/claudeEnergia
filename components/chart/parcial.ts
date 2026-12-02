import { valorSerie, type PropsTooltip } from "@/components/chart/Tooltip";

/** Sufijo de la serie que dibuja el tramo del mes en curso. */
export const PARCIAL = "·parcial";

type Fila = Record<string, string | number | null>;

/**
 * El mes en curso (índice `indice`) tiene datos a medias: su valor no es un mes completo,
 * así que sale de la línea continua y se dibuja aparte, como un tramo discontinuo que parte del último mes cerrado.
 * Con `indice` < 0 devuelve las mismas filas.
 */
export function conTramoParcial<T extends Fila>(filas: T[], claves: string[], indice: number): Fila[] {
  if (indice < 0) return filas;
  return filas.map((fila, i) => {
    const salida: Fila = { ...fila };
    for (const clave of claves) {
      salida[clave + PARCIAL] = i === indice || i === indice - 1 ? fila[clave] : null;
      if (i === indice) salida[clave] = null;
    }
    return salida;
  });
}

/** Valor de una serie en el tooltip: el de la línea continua o, en el mes en curso, el del tramo discontinuo. */
export const valorConParcial = (payload: PropsTooltip["payload"], clave: string): number | null =>
  valorSerie(payload, clave) ?? valorSerie(payload, clave + PARCIAL);
