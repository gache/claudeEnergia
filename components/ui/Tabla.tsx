import type { ReactNode } from "react";
import Tarjeta from "@/components/ui/Tarjeta";

/** Color de una columna: el mismo para su cabecera y para el fondo de sus celdas. */
export type Tono = "neutro" | "brand" | "hc" | "hp";

// Clases literales para que Tailwind las detecte.
const CABECERA: Record<Tono, string> = {
  neutro: "text-slate-500 bg-slate-50/80",
  brand:  "text-brand-600 bg-brand-50/40",
  hc:     "text-hc-600 bg-hc-50/50",
  hp:     "text-hp-600 bg-hp-50/50",
};

const FONDO: Record<Tono, { cuerpo: string; pie: string }> = {
  neutro: { cuerpo: "", pie: "" },
  brand:  { cuerpo: "bg-brand-50/20 group-hover:bg-brand-50/40 transition-colors", pie: "" },
  hc:     { cuerpo: "bg-hc-50/20 group-hover:bg-hc-50/40 transition-colors",       pie: "bg-hc-50/30" },
  hp:     { cuerpo: "bg-hp-50/20 group-hover:bg-hp-50/40 transition-colors",       pie: "bg-hp-50/30" },
};

type Alinear = "left" | "right" | "center";
const ALINEAR: Record<Alinear, string> = { left: "text-left", right: "text-right", center: "text-center" };

/** `extremo`: primera o última columna (más margen lateral). */
export function Th({ children, tono = "neutro", alinear = "right", extremo = false }: {
  children: ReactNode; tono?: Tono; alinear?: Alinear; extremo?: boolean;
}) {
  return (
    <th scope="col" className={`${ALINEAR[alinear]} ${extremo ? "px-6" : "px-4"} py-3 text-[10px] font-bold uppercase tracking-widest border-b border-slate-100 ${CABECERA[tono]}`}>
      {children}
    </th>
  );
}

/**
 * Celda de datos. `num` = cifra (monoespaciada, alineada a la derecha);
 * `fondo` tiñe la columna; `pie` = fila de totales; `className` añade color y peso.
 */
export function Td({ children, num = false, fondo = "neutro", pie = false, extremo = false, alinear, className = "" }: {
  children?: ReactNode; num?: boolean; fondo?: Tono; pie?: boolean; extremo?: boolean; alinear?: Alinear; className?: string;
}) {
  const alineado = ALINEAR[alinear ?? (num ? "right" : "left")];
  return (
    <td className={`${extremo ? "px-6" : "px-4"} ${pie ? "py-4" : "py-3.5"} ${alineado} ${num ? "font-mono tabular-nums" : ""} ${FONDO[fondo][pie ? "pie" : "cuerpo"]} ${className}`}>
      {children}
    </td>
  );
}

/** Tarjeta de tabla: puntos de color, título, insignia a la derecha y tabla con scroll horizontal. */
export function TarjetaTabla({ titulo, puntos, insignia, controles, children }: {
  titulo: ReactNode; puntos: [string, string]; insignia?: ReactNode; children: ReactNode;
  /** Sustituye a la insignia: controles (p. ej. un selector) en el extremo derecho de la cabecera. */
  controles?: ReactNode;
}) {
  return (
    <Tarjeta interactiva className="overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="flex gap-1">
            {puntos.map(p => <div key={p} className={`w-2.5 h-2.5 rounded-full ${p}`} />)}
          </div>
          <h2 className="section-title">{titulo}</h2>
        </div>
        {controles ?? (insignia && <span className="badge bg-slate-50 text-slate-500 border border-slate-200 text-[10px]">{insignia}</span>)}
      </div>
      <div className="overflow-x-auto">{children}</div>
    </Tarjeta>
  );
}

/** "1 mes" / "3 meses" */
export const meses = (n: number) => `${n} mes${n !== 1 ? "es" : ""}`;
