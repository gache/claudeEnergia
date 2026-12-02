import { flecha, porcentaje } from "@/lib/formato";

// Clases literales para que Tailwind las detecte.
const TONO = {
  sube:  "bg-red-50 text-red-600 border border-red-100",
  baja:  "bg-savings-50 text-savings-700 border border-savings-100",
  igual: "bg-slate-50 text-slate-500 border border-slate-200",
} as const;

/**
 * Variación en %: ▲ rojo si subió, ▼ verde si bajó, ▬ gris si no cambió.
 * `parcial` (mes en curso): sus datos están a medias, así que no se compara y solo se avisa.
 */
export default function VarBadge({ pct, parcial = false }: { pct: number | null; parcial?: boolean }) {
  const base = "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide";
  if (parcial) return <span className={`${base} ${TONO.igual}`}>en curso</span>;
  if (pct === null) return <span className="text-slate-500 text-xs">—</span>;
  const tono = pct > 0 ? TONO.sube : pct < 0 ? TONO.baja : TONO.igual;
  return (
    <span className={`${base} ${tono}`}>
      <span aria-hidden="true">{flecha(pct)}</span> {porcentaje(Math.abs(pct))}
    </span>
  );
}
