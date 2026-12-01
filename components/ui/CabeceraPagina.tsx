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

/**
 * Cabecera común de las páginas: insignias, título y descripción.
 * `centrada` para formularios; si no, `acciones` se coloca a la derecha.
 */
export default function CabeceraPagina({ titulo, descripcion, insignias, acciones, centrada = false }: {
  titulo: string; descripcion: ReactNode; insignias?: ReactNode; acciones?: ReactNode; centrada?: boolean;
}) {
  const texto = (
    <div>
      {insignias && <div className={`flex items-center gap-2 mb-1 ${centrada ? "justify-center" : ""}`}>{insignias}</div>}
      <h1 className="titulo-pagina">{titulo}</h1>
      <div className={`h-1 w-12 rounded-full bg-gradient-to-r from-hc-500 to-hp-500 mt-2 ${centrada ? "mx-auto" : ""}`} />
      <p className="text-slate-500 text-sm mt-1">{descripcion}</p>
    </div>
  );
  if (centrada) return <div className="text-center">{texto}</div>;
  return (
    <div className="flex items-start justify-between gap-4 flex-wrap">
      {texto}
      {acciones}
    </div>
  );
}
