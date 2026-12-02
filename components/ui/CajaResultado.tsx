import { eurosConSigno } from "@/lib/formato";
import { anualizar, tendencia, type Tendencia } from "@/lib/calculadora";

// Clases literales para que Tailwind las detecte.
const ESTILO: Record<Tendencia, { caja: string; titulo: string; cifra: string; anual: string }> = {
  ahorro: { caja: "bg-savings-50 border-savings-200", titulo: "text-savings-700", cifra: "text-savings-700", anual: "text-savings-600" },
  extra:  { caja: "bg-red-50 border-red-200",         titulo: "text-red-500",     cifra: "text-red-600",     anual: "text-red-500" },
  igual:  { caja: "bg-slate-50 border-slate-200",     titulo: "text-slate-500",   cifra: "text-slate-500",   anual: "text-slate-500" },
};

/**
 * Resultado de una simulación: cuánto cambia el coste (negativo = ahorro) y su estimación anual.
 * `titulos` da el texto de cada caso; `detalle` explica de dónde sale.
 */
export default function CajaResultado({ diferencia, titulos, detalle }: {
  diferencia: number; titulos: Record<Tendencia, string>; detalle: string;
}) {
  const t = tendencia(diferencia);
  const e = ESTILO[t];
  return (
    <div className={`rounded-xl p-4 border flex items-center justify-between ${e.caja}`}>
      <div>
        <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${e.titulo}`}>{titulos[t]}</p>
        <p className={`text-2xl font-bold tabular-nums ${e.cifra}`}>{eurosConSigno(diferencia)}</p>
        <p className="text-xs text-slate-500 mt-1">{detalle}</p>
      </div>
      {t !== "igual" && (
        <div className="text-right">
          <p className={`text-xs font-semibold ${e.anual}`}>Anual estimado</p>
          <p className={`text-lg font-bold ${e.cifra}`}>{eurosConSigno(anualizar(diferencia))}</p>
        </div>
      )}
    </div>
  );
}
