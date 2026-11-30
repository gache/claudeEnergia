/** Valor de un campo kWh tal como lo escribe el usuario, ya interpretado. */
export type LecturaKwh = { kwh: number; invalido: boolean };

/** Interpreta el texto de un campo kWh. Vacío = 0; negativo o infinito = inválido. */
export function leerKwh(texto: string): LecturaKwh {
  const kwh = parseFloat(texto) || 0;
  return { kwh, invalido: texto !== "" && (kwh < 0 || !Number.isFinite(kwh)) };
}

export type EstadoGuardado = "guardado" | "error" | "listo" | "vacio";

/** Única decisión sobre qué puede hacer el botón Guardar. */
export function estadoGuardado(hc: LecturaKwh, hp: LecturaKwh, recienGuardado: boolean): EstadoGuardado {
  if (recienGuardado) return "guardado";
  if (hc.invalido || hp.invalido) return "error";
  if (hc.kwh > 0 || hp.kwh > 0) return "listo";
  return "vacio";
}
