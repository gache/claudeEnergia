import { KPIMensual, MESES } from "./data";

const COLUMNAS: [string, (d: KPIMensual) => string][] = [
  ["Mes",             d => MESES[d.mes - 1]],
  ["HC (kWh)",        d => d.hc.toFixed(3)],
  ["HP (kWh)",        d => d.hp.toFixed(3)],
  ["Total (kWh)",     d => d.total.toFixed(3)],
  ["Coste HC (€)",    d => d.costoHC.toFixed(3)],
  ["Coste HP (€)",    d => d.costoHP.toFixed(3)],
  ["Coste Total (€)", d => d.costoTotal.toFixed(3)],
  ["% HC",            d => d.pctHC.toFixed(1)],
  ["% HP",            d => d.pctHP.toFixed(1)],
];

/** CSV de consumo mensual: cabecera + una fila por mes. */
export function csvConsumo(datos: KPIMensual[]): string {
  return [COLUMNAS.map(([t]) => t), ...datos.map(d => COLUMNAS.map(([, f]) => f(d)))]
    .map(fila => fila.join(","))
    .join("\n");
}

/** Descarga un texto como archivo CSV (con BOM para que Excel lea bien los acentos). */
export function descargarCSV(contenido: string, nombre: string) {
  const blob = new Blob(["﻿" + contenido], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}
