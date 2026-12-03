import type { KPIMensual } from "@/lib/data";
import { MESES, porMes } from "@/lib/data";
import { variacionPct } from "@/lib/proyeccion";
import Tarjeta from "@/components/ui/Tarjeta";
import { conSigno, euros, flecha, numero } from "@/lib/formato";

/** Única decisión de color para una variación: bajar es bueno. */
const tono = (v: number) =>
  v < 0 ? "bg-savings-50 text-savings-700 border-savings-200"
  : v > 0 ? "bg-red-50 text-red-600 border-red-200"
  : "bg-slate-50 text-slate-500 border-slate-200";

function Variacion({ v, className }: { v: number | undefined; className: string }) {
  if (v === undefined) return null;
  return <span className={`${className} ${tono(v)}`}><span aria-hidden="true">{flecha(v)}</span> {conSigno(v, 0)}%</span>;
}

function MetricRow({ label, curr, prev, color }: { label: string; curr: number; prev?: number; color: string }) {
  const maxVal = Math.max(curr, prev ?? 0) || 1;
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 shrink-0">{label}</span>
        <div className="flex items-baseline gap-1.5 min-w-0 overflow-hidden">
          <span className="text-xs font-mono font-bold text-slate-700 tabular-nums">{numero(curr, 1)}</span>
          {prev !== undefined && (
            <span className="text-[10px] font-mono text-slate-500 tabular-nums truncate">/ {numero(prev, 1)}</span>
          )}
        </div>
        <Variacion v={variacionPct(curr, prev)} className="text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0" />
      </div>
      <div className="space-y-1">
        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700 animate-crecer"
            style={{ width: `${(curr / maxVal) * 100}%`, background: `linear-gradient(90deg, ${color}88, ${color})` }} />
        </div>
        {prev !== undefined && (
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-slate-300 transition-all duration-700 animate-crecer" style={{ width: `${(prev / maxVal) * 100}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Verde si el mes consumió menos que el año pasado, rojo si más; neutro si está en curso o sin base. */
const acentoMes = (enCurso: boolean, pct: number | undefined) =>
  enCurso || pct === undefined || pct === 0 ? "brand" : pct < 0 ? "savings" : "hp";

function TarjetaMes({ d, prev: anterior, año, seleccionado, enCurso }: {
  d: KPIMensual; prev?: KPIMensual; año: number; seleccionado: boolean; enCurso: boolean;
}) {
  // Un mes a medias no se puede comparar con uno entero: sin variaciones, solo el aviso.
  const prev = enCurso ? undefined : anterior;
  return (
    <Tarjeta acento={acentoMes(enCurso, variacionPct(d.total, prev?.total))} sombra="ninguna"
      className={`p-5 tarjeta-hover ${seleccionado ? "ring-2 ring-indigo-300" : ""}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-black text-slate-900">{MESES[d.mes - 1]}</h3>
          {seleccionado && <span className="text-[10px] font-bold text-indigo-600 bg-indigo-100 px-1.5 py-0.5 rounded">sel</span>}
        </div>
        {enCurso
          ? <span className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-lg">en curso</span>
          : <Variacion v={variacionPct(d.total, prev?.total)} className="text-xs font-bold px-2 py-0.5 rounded-lg border" />}
      </div>

      <div className="flex items-center gap-3 mb-3">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-1.5 rounded-full bg-slate-300" />
          <span className="text-[9px] text-slate-500 font-bold">{año - 1}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-1.5 rounded-full bg-indigo-400" />
          <span className="text-[9px] text-slate-500 font-bold">{año}</span>
        </div>
      </div>

      <div className="space-y-3">
        <MetricRow label="HC (kWh)"    curr={d.hc}    prev={prev?.hc}    color="#3b82f6" />
        <MetricRow label="HP (kWh)"    curr={d.hp}    prev={prev?.hp}    color="#dc2626" />
        <MetricRow label="Total (kWh)" curr={d.total} prev={prev?.total} color="#6366f1" />
      </div>

      <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Costo</p>
          <p className="text-base font-black text-slate-900 tabular-nums">{euros(d.costoTotal)}</p>
          {prev && <p className="text-[10px] text-slate-500 font-mono">{euros(prev.costoTotal)} · {año - 1}</p>}
        </div>
        <Variacion v={variacionPct(d.costoTotal, prev?.costoTotal)} className="text-sm font-black px-2.5 py-1 rounded-xl border" />
      </div>
    </Tarjeta>
  );
}

const COLUMNAS = ["grid-cols-1 max-w-xs", "grid-cols-1 sm:grid-cols-2", "grid-cols-1 sm:grid-cols-3"];

/** Hasta 3 meses que terminan en el seleccionado, cada uno frente al mismo mes del año anterior. */
export default function ComparativaMeses({ meses, anteriores, año, mesSeleccionado, mesEnCurso }: {
  meses: KPIMensual[]; anteriores: KPIMensual[]; año: number; mesSeleccionado: number;
  /** Mes que aún no ha terminado: se muestra sin compararlo con el año anterior. */
  mesEnCurso?: number;
}) {
  if (meses.length === 0) return null;
  const anteriorPorMes = porMes(anteriores);

  return (
    <div className="">
      <h2 className="section-title mb-4">
        {meses.length === 1 ? "Mes seleccionado" : `Últimos ${meses.length} meses`} — {año} vs {año - 1}
      </h2>
      <div className={`grid gap-5 ${COLUMNAS[Math.min(meses.length, 3) - 1]}`}>
        {meses.map(d => (
          <TarjetaMes key={d.mes} d={d} prev={anteriorPorMes.get(d.mes)} año={año}
            seleccionado={d.mes === mesSeleccionado} enCurso={d.mes === mesEnCurso} />
        ))}
      </div>
    </div>
  );
}
