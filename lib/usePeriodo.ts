import { useState } from "react";

/** Año y mes seleccionados; por defecto el mes actual (el año puede darse aparte). */
export function usePeriodo(añoInicial: number = new Date().getFullYear()) {
  const [periodo, setPeriodoState] = useState({ año: añoInicial, mes: new Date().getMonth() + 1 });
  const setPeriodo = (año: number, mes: number) => setPeriodoState({ año, mes });
  return { ...periodo, setPeriodo };
}
