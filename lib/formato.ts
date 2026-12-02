// Formato de cifras a la española (1.263,42): el único sitio donde se decide cómo se escriben los números.

const FORMATOS = new Map<number, Intl.NumberFormat>();
const formato = (decimales: number) => {
  let f = FORMATOS.get(decimales);
  if (!f) {
    f = new Intl.NumberFormat("es-ES", { minimumFractionDigits: decimales, maximumFractionDigits: decimales, useGrouping: "always" } as Intl.NumberFormatOptions);
    FORMATOS.set(decimales, f);
  }
  return f;
};
const HASTA_DOS = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 0, maximumFractionDigits: 2, useGrouping: "always" } as Intl.NumberFormatOptions);

/** Número con `decimales` fijos, coma decimal y punto de millar: "1.262,14". */
export const numero = (n: number, decimales: number): string => formato(decimales).format(n);

/** Número con `decimales` y "+" delante si es positivo ("+3,2", "-3,2", "0,0"). */
export const conSigno = (n: number, decimales: number): string => `${n > 0 ? "+" : ""}${numero(n, decimales)}`;

/** Marca de una variación: ▲ subió, ▼ bajó, ▬ igual. */
export const flecha = (v: number): string => (v > 0 ? "▲" : v < 0 ? "▼" : "▬");

/** Importe en euros a la española: "1.263,42 €". */
export const euros = (n: number): string => `${numero(n, 2)} €`;

/** Importe con "+" delante si es positivo: "+560,19 €". */
export const eurosConSigno = (n: number): string => `${conSigno(n, 2)} €`;

/** Energía con hasta dos decimales, sin ceros de sobra: "6.646,78 kWh", "120 kWh". */
export const kwhTexto = (n: number): string => `${HASTA_DOS.format(n)} kWh`;

/** Precio por kWh con los cinco decimales con que se cotiza: "0,19008". */
export const tarifaTexto = (n: number): string => numero(n, 5);

/** Porcentaje, por defecto con un decimal y sin espacio: "57,1%". */
export const porcentaje = (n: number, decimales = 1): string => `${numero(n, decimales)}%`;
