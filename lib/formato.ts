/** Número con `decimales` y "+" delante si es positivo ("+3.2", "-3.2", "0.0"). */
export const conSigno = (n: number, decimales: number): string =>
  `${n > 0 ? "+" : ""}${n.toFixed(decimales)}`;

const FORMATO = (min: number, max: number) =>
  new Intl.NumberFormat("es-ES", { minimumFractionDigits: min, maximumFractionDigits: max, useGrouping: "always" } as Intl.NumberFormatOptions);
const DOS_DECIMALES = FORMATO(2, 2);
const HASTA_DOS = FORMATO(0, 2);
const UN_DECIMAL = FORMATO(1, 1);

/** Importe en euros a la española: "1.263,42 €". */
export const euros = (n: number): string => `${DOS_DECIMALES.format(n)} €`;

/** Importe con "+" delante si es positivo: "+560,19 €". */
export const eurosConSigno = (n: number): string => `${n > 0 ? "+" : ""}${euros(n)}`;

/** Energía con hasta dos decimales, sin ceros de sobra: "6.646,78 kWh", "120 kWh". */
export const kwhTexto = (n: number): string => `${HASTA_DOS.format(n)} kWh`;

/** Porcentaje con un decimal: "57,1 %". */
export const porcentaje = (n: number): string => `${UN_DECIMAL.format(n)} %`;
