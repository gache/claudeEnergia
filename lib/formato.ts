/** Número con `decimales` y "+" delante si es positivo ("+3.2", "-3.2", "0.0"). */
export const conSigno = (n: number, decimales: number): string =>
  `${n > 0 ? "+" : ""}${n.toFixed(decimales)}`;
