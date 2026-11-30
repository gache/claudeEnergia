import type { KPIMensual } from "@/lib/data";
import type { ReactNode } from "react";

export type Celda = string | { texto: string; clase: string };
export type Columna = { titulo: string; clase?: string };

/** Tabla accesible con los mismos datos del gráfico, plegada bajo "Ver datos en tabla". */
function TablaDatos({ titulo, columnas, filas }: { titulo: string; columnas: Columna[]; filas: Celda[][] }) {
  const alinear = (i: number) => (i === 0 ? "text-left pr-3" : i === columnas.length - 1 ? "text-right pl-2" : "text-right px-2");
  return (
    <details className="mt-3">
      <summary className="text-xs text-slate-400 cursor-pointer hover:text-slate-600 transition-colors select-none w-fit">
        Ver datos en tabla
      </summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-xs" aria-label={titulo}>
          <thead>
            <tr className="border-b border-slate-100">
              {columnas.map((c, i) => (
                <th key={c.titulo} className={`py-1.5 font-semibold ${alinear(i)} ${c.clase ?? "text-slate-500"}`}>{c.titulo}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map(fila => (
              <tr key={String(typeof fila[0] === "string" ? fila[0] : fila[0].texto)} className="border-b border-slate-50">
                {fila.map((celda, i) => {
                  const { texto, clase } = typeof celda === "string" ? { texto: celda, clase: "" } : celda;
                  return (
                    <td key={i} className={`py-1 ${alinear(i)} ${i === 0 ? "text-slate-600" : "font-mono"} ${clase}`}>{texto}</td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

type Props = {
  titulo: string;
  subtitulo?: ReactNode;
  /** Contenido a la derecha de la cabecera (insignias, leyenda del año anterior...). */
  extra?: ReactNode;
  /** Ancho mínimo del área del gráfico antes de hacer scroll horizontal. */
  anchoMinimo?: "min-w-[300px]" | "min-w-[480px]" | "min-w-[500px]";
  tabla?: { columnas: Columna[]; filas: Celda[][] };
  children: ReactNode;
};

/** Tarjeta común de todos los gráficos: cabecera, área con scroll y tabla de datos opcional. */
export default function ChartCard({ titulo, subtitulo, extra, anchoMinimo = "min-w-[300px]", tabla, children }: Props) {
  return (
    <div className="bg-white rounded-2xl shadow-card-md border border-slate-100 p-6 hover:shadow-card-lg transition-shadow duration-300">
      <div className="mb-5 flex items-start justify-between gap-2">
        <div>
          <h2 className="section-title">{titulo}</h2>
          {subtitulo && <div className="text-xs text-slate-400 mt-1">{subtitulo}</div>}
        </div>
        {extra && <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">{extra}</div>}
      </div>
      <div className="overflow-x-auto -mx-1">
        <div className={anchoMinimo}>{children}</div>
      </div>
      {tabla && <TablaDatos titulo={titulo} {...tabla} />}
    </div>
  );
}

/** Props comunes de los gráficos mensuales de un año (con el año anterior opcional). */
export type PropsGraficoMensual = {
  data: KPIMensual[];
  title?: string;
  highlightMonth?: number;
  prevData?: KPIMensual[];
  prevYear?: number;
};
