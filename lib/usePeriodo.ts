import { useState } from "react";
import { hoy } from "./fecha";

/** Año y mes seleccionados; por defecto el mes actual (el año puede darse aparte). */
export function usePeriodo(añoInicial: number = hoy().año) {
  const [periodo, setPeriodoState] = useState({ año: añoInicial, mes: hoy().mes });
  const setPeriodo = (año: number, mes: number) => setPeriodoState({ año, mes });
  return { ...periodo, setPeriodo };
}
