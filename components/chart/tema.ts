/** Única fuente de colores y estilos de los gráficos. */
export const COLOR = {
  hc: "#3b82f6",
  hp: "#dc2626",
  total: "#8b5cf6",
  hcSuave: "#bfdbfe",
  hpSuave: "#fecaca",
  previo: "#94a3b8",
  previoSuave: "#cbd5e1",
  resaltado: "#6366f1",
  rejilla: "#e2e8f0",
} as const;

export const REJILLA = { strokeDasharray: "3 3", stroke: COLOR.rejilla, vertical: false };

export const EJE_X = {
  dataKey: "mes",
  tick: { fontSize: 11, fill: COLOR.previo, fontWeight: 500 },
  axisLine: false,
  tickLine: false,
};

export const EJE_Y = { tick: { fontSize: 11, fill: COLOR.previo }, axisLine: false, tickLine: false };

export const LEYENDA = {
  wrapperStyle: { fontSize: 12, fontWeight: 500, paddingTop: 16 },
  iconType: "circle" as const,
  iconSize: 8,
};

export const ANIMACION = { animationDuration: 1100, animationEasing: "ease-out" as const };

/** Serie del año anterior: discontinua, sin puntos ni leyenda. */
export const SERIE_PREVIA = {
  strokeWidth: 1.5,
  strokeDasharray: "5 4",
  dot: false,
  legendType: "none" as const,
  connectNulls: true,
};

export const CURSOR_LINEA = { stroke: COLOR.rejilla, strokeWidth: 1 };
export const CURSOR_BARRA = { fill: "rgba(0,0,0,.03)" };
