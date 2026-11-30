"use client";

import dynamic from "next/dynamic";
import { useState, Suspense, useMemo, useId } from "react";
import { ArrowRight, Award } from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";
import { MESES, ANOS_DISPONIBLES } from "@/lib/data";
import ChartSkeleton from "@/components/ChartSkeleton";
import TableSkeleton from "@/components/TableSkeleton";
import VarBadge from "@/components/VarBadge";
import { TarjetaAhorro } from "@/components/AhorroAcumulado";
import { Th, Td, TarjetaTabla, meses } from "@/components/ui/Tabla";
import { compararAños, formatearVariacion, type FilaComparativa, type ResumenComparativa } from "@/lib/comparativa";

const ComparativaChart      = dynamic(() => import("@/components/ComparativaChart"),      { ssr: false, loading: () => <ChartSkeleton /> });
const ComparativaHCHPChart  = dynamic(() => import("@/components/ComparativaHCHPChart"),  { ssr: false, loading: () => <ChartSkeleton /> });

type TonoDato = "bien" | "mal" | "neutro";
const COLOR_DATO: Record<TonoDato, string> = { bien: "text-emerald-700", mal: "text-red-600", neutro: "text-slate-800" };
const COLOR_ICONO: Record<TonoDato, string> = { bien: "text-emerald-500", mal: "text-red-400", neutro: "text-slate-400" };

/** Bajar es bueno: tono de una variación (o neutro si no hay dato). */
const tonoDe = (v: number | undefined): TonoDato => (v === undefined ? "neutro" : v < 0 ? "bien" : "mal");

function TarjetaDato({ label, value, subLabel, tono, icono: Icono }: {
  label: string; value: string | null; subLabel?: string; tono: TonoDato; icono?: React.ElementType;
}) {
  return (
    <div className="rounded-2xl p-5 border border-slate-100 bg-white shadow-card-md hover:shadow-card-lg transition-shadow duration-300">
      <div className="flex items-center gap-1.5 mb-2">
        {Icono && <Icono className={`w-3.5 h-3.5 ${COLOR_ICONO[tono]}`} />}
        <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">{label}</p>
      </div>
      <p className={`text-3xl font-bold tabular-nums leading-none ${COLOR_DATO[tono]}`}>{value ?? "—"}</p>
      {subLabel && <p className="text-xs text-slate-400 mt-2">{subLabel}</p>}
    </div>
  );
}

function SelectorAño({ etiqueta, valor, excluir, onChange }: {
  etiqueta: string; valor: number; excluir: number; onChange: (a: number) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{etiqueta}</label>
      <select id={id} value={valor} onChange={e => onChange(+e.target.value)}
        className="px-3 py-1.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-400/30 focus:border-brand-400 min-h-[36px]">
        {ANOS_DISPONIBLES.filter(y => y !== excluir).map(y => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  );
}

function Resumen({ r, year1, year2 }: { r: ResumenComparativa | null; year1: number; year2: number }) {
  const mesDestacado = (clave: "mejorMes" | "peorMes") =>
    r ? { value: MESES[r[clave].mes - 1], subLabel: `${formatearVariacion(r[clave].v)} vs ${year1}` } : { value: null, subLabel: "Sin datos" };
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 animate-slide-up" style={{ animationDelay: "50ms" }}>
      <TarjetaDato label="Var. media consumo" value={r && formatearVariacion(r.varTotal)}
        subLabel={`${year2} vs ${year1} · ${r?.meses ?? 0}m`} tono={tonoDe(r?.varTotal)} />
      <TarjetaDato label="Var. media coste" value={r && formatearVariacion(r.varCosto)}
        subLabel="impacto económico" tono={tonoDe(r?.varCosto)} />
      <TarjetaDato label="Mejor mes" icono={Award} tono="bien" {...mesDestacado("mejorMes")} />
      <TarjetaDato label="Peor mes" icono={Award} tono="mal" {...mesDestacado("peorMes")} />
    </div>
  );
}

/** Una cifra del año base (tenue, "—" si no hay) y otra del comparado (destacada). */
const base = (v: number) => (v ? v.toFixed(3) : "—");

function TablaComparativa({ filas, r, year1, year2 }: { filas: FilaComparativa[]; r: ResumenComparativa | null; year1: number; year2: number }) {
  const n = r?.meses ?? 0;
  return (
    <TarjetaTabla titulo={`Tabla comparativa — ${year1} vs ${year2}`} puntos={["bg-slate-300", "bg-brand-500"]} insignia={`${meses(n)} comparados`}>
      <table className="w-full text-sm min-w-[680px]" aria-label={`Comparativa de consumo y coste ${year1} vs ${year2}`}>
        <thead>
          <tr>
            <Th alinear="left" extremo>Mes</Th>
            <Th>kWh {year1}</Th>
            <Th tono="brand">kWh {year2}</Th>
            <Th>Var% Total</Th>
            <Th tono="hc">Var% HC</Th>
            <Th tono="hp">Var% HP</Th>
            <Th>€ {year1}</Th>
            <Th tono="brand">€ {year2}</Th>
            <Th extremo>Var% Coste</Th>
          </tr>
        </thead>
        <tbody>
          {filas.map(d => (
            <tr key={d.mes} className="group border-b border-slate-50 hover:bg-slate-50/60 transition-colors duration-100">
              <Td extremo>
                <div className="flex items-center gap-3">
                  <div className={`w-1 h-6 rounded-full flex-shrink-0 ${{ bien: "bg-savings-400", mal: "bg-red-400", neutro: "bg-slate-200" }[tonoDe(d.varTotal ?? undefined)]}`} />
                  <span className="font-bold text-slate-800">{MESES[d.mes - 1]}</span>
                </div>
              </Td>
              <Td num className="text-slate-500">{base(d.total1)}</Td>
              <Td num fondo="brand" className="font-bold text-slate-800">{d.total2.toFixed(3)}</Td>
              <Td alinear="right"><VarBadge pct={d.varTotal} /></Td>
              <Td alinear="right"><VarBadge pct={d.varHC} /></Td>
              <Td alinear="right"><VarBadge pct={d.varHP} /></Td>
              <Td num className="text-xs text-slate-400">{base(d.costo1)}</Td>
              <Td num fondo="brand" className="text-xs font-semibold text-slate-700">{d.costo2.toFixed(3)}</Td>
              <Td extremo alinear="right"><VarBadge pct={d.varCosto} /></Td>
            </tr>
          ))}
        </tbody>
        {r && (
          <tfoot>
            <tr className="border-t-2 border-slate-200 bg-slate-50">
              <Td pie extremo><span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Acumulado</span></Td>
              <Td pie num className="font-bold text-slate-400">{r.total1.toFixed(3)}</Td>
              <Td pie num className="font-bold text-slate-900">{r.total2.toFixed(3)}</Td>
              <Td pie alinear="right"><VarBadge pct={r.varTotal} /></Td>
              <Td pie alinear="right"><VarBadge pct={r.varHC} /></Td>
              <Td pie alinear="right"><VarBadge pct={r.varHP} /></Td>
              <Td pie num className="text-xs font-bold text-slate-400">{r.costo1.toFixed(3)}</Td>
              <Td pie num className="text-xs font-bold text-slate-900">{r.costo2.toFixed(3)}</Td>
              <Td pie extremo alinear="right"><VarBadge pct={r.varCosto} /></Td>
            </tr>
          </tfoot>
        )}
      </table>
    </TarjetaTabla>
  );
}

/** Por defecto: los dos últimos años con datos (o 2025 → 2026). */
function añosIniciales(conDatos: number[]): [number, number] {
  const n = conDatos.length;
  return [n >= 2 ? conDatos[n - 2] : 2025, n >= 1 ? conDatos[n - 1] : 2026];
}

export default function ComparativaPage() {
  const { getByYear, registros } = useEnergy();
  const [inicial1, inicial2] = añosIniciales(ANOS_DISPONIBLES.filter(y => registros.some(r => r.año === y)));
  const [year1, setYear1] = useState(inicial1);
  const [year2, setYear2] = useState(inicial2);

  const k1 = getByYear(year1);
  const k2 = getByYear(year2);
  const { filas, resumen } = useMemo(() => compararAños(k1, k2), [k1, k2]);

  return (
    <div className="space-y-7 animate-fade-in">
      <div className="flex items-start justify-between gap-4 flex-wrap animate-slide-up">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge bg-brand-50 text-brand-700 border border-brand-100">Análisis interanual</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 leading-tight">Comparativa interanual</h1>
          <p className="text-slate-500 text-sm mt-1">Consumo y costes comparados · {year1} vs {year2}</p>
        </div>
        <div className="flex items-center gap-3 bg-white/70 backdrop-blur-md border border-slate-200/60 rounded-2xl px-4 py-3 shadow-card hover:shadow-card-md transition-shadow duration-300 flex-wrap">
          <SelectorAño etiqueta="Base" valor={year1} excluir={year2} onChange={setYear1} />
          <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <SelectorAño etiqueta="Comp." valor={year2} excluir={year1} onChange={setYear2} />
        </div>
      </div>

      <Resumen r={resumen} year1={year1} year2={year2} />

      {resumen && (
        <div className="animate-slide-up" style={{ animationDelay: "75ms" }}>
          <TarjetaAhorro icono={Award} titulo={`Ahorro total acumulado — ${year2} vs ${year1}`}
            valor={resumen.ahorro} decimales={2} unidad="€" nota={`${meses(resumen.meses)} comparados`} />
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 animate-slide-up" style={{ animationDelay: "100ms" }}>
        {(["consumo", "costo"] as const).map(modo => (
          <Suspense key={modo} fallback={<ChartSkeleton />}>
            <ComparativaChart data={filas} mode={modo} year1={year1} year2={year2}
              title={`${modo === "consumo" ? "Consumo total (kWh)" : "Coste total (€)"} — ${year1} vs ${year2}`} />
          </Suspense>
        ))}
      </div>

      <div className="animate-slide-up" style={{ animationDelay: "125ms" }}>
        <Suspense fallback={<ChartSkeleton />}>
          <ComparativaHCHPChart data={filas} year1={year1} year2={year2} />
        </Suspense>
      </div>

      <Suspense fallback={<TableSkeleton rows={5} />}>
        <div className="animate-slide-up" style={{ animationDelay: "150ms" }}>
          <TablaComparativa filas={filas} r={resumen} year1={year1} year2={year2} />
        </div>
      </Suspense>
    </div>
  );
}
