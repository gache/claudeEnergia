import type { ReactNode } from "react";

// Clases literales para que Tailwind las detecte.
const TONO = {
  brand:  "bg-brand-50 text-brand-700 border border-brand-100",
  neutro: "bg-slate-100 text-slate-600 border border-slate-200",
  ambar:  "bg-amber-50 text-amber-700 border border-amber-200",
  hc:     "badge-hc",
  hp:     "badge-hp",
} as const;

export function Insignia({ tono = "neutro", children }: { tono?: keyof typeof TONO; children: ReactNode }) {
  return <span className={`badge ${TONO[tono]}`}>{children}</span>;
}

/** Cabecera común de las páginas, centrada: insignias, título, descripción y, debajo, `acciones`. */
export default function CabeceraPagina({ titulo, descripcion, insignias, acciones }: {
  titulo: string; descripcion: ReactNode; insignias?: ReactNode; acciones?: ReactNode;
}) {
  return (
    <div className="text-center">
      {insignias && <div className="flex items-center justify-center gap-2 flex-wrap mb-1">{insignias}</div>}
      <h1 className="titulo-pagina">{titulo}</h1>
      <div className="h-1 w-12 rounded-full bg-gradient-to-r from-hc-500 to-hp-500 mt-2 mx-auto" />
      <p className="text-slate-500 text-sm mt-3">{descripcion}</p>
      {acciones && <div className="mt-4 flex justify-center">{acciones}</div>}
    </div>
  );
}
