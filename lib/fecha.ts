/** Año y mes (1–12) de hoy. Única lectura del reloj de la app. */
export function hoy(): { año: number; mes: number } {
  const ahora = new Date();
  return { año: ahora.getFullYear(), mes: ahora.getMonth() + 1 };
}
