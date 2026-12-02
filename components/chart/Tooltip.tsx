import type { ReactNode } from "react";

/** Caja común de todos los tooltips de gráficos. */
export function TooltipCaja({ titulo, children }: { titulo: ReactNode; children: ReactNode }) {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-card-lg p-4 min-w-[160px]">
      <p className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">{titulo}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

/** "● nombre ........ valor". `tenue` = dato de referencia (año anterior). */
export function FilaTooltip({ nombre, valor, color, tenue = false }: {
  nombre: string; valor: string; color?: string; tenue?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className={`flex items-center gap-2 text-xs ${tenue ? "text-slate-500" : "text-slate-500"}`}>
        {color && <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: color }} />}
        {nombre}
      </span>
      <span
        className={`tabular-nums ${tenue ? "text-xs font-mono text-slate-500" : "text-sm font-bold"}`}
        style={tenue ? undefined : { color }}
      >
        {valor}
      </span>
    </div>
  );
}

/** Bloque separado por una línea, p. ej. los datos del año anterior. */
export function SeccionTooltip({ titulo, children }: { titulo: ReactNode; children: ReactNode }) {
  return (
    <div className="pt-2 mt-1 border-t border-slate-100 space-y-1.5">
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{titulo}</p>
      {children}
    </div>
  );
}

/** Recharts entrega el valor de cada serie en `payload`; null si la serie no está. */
export function valorSerie(payload: PropsTooltip["payload"], clave: string): number | null {
  const v = payload?.find(p => p.dataKey === clave)?.value;
  return typeof v === "number" ? v : null;
}

/** Props que Recharts pasa a un tooltip personalizado. */
export type PropsTooltip = {
  active?: boolean;
  payload?: { dataKey?: unknown; value?: unknown; payload?: Record<string, unknown> }[];
  label?: string;
};
