"use client";

import { useState, useMemo, useId } from "react";
import { ArrowRight, Award } from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";
import { MESES, ANOS_DISPONIBLES } from "@/lib/data";
import ChartSkeleton from "@/components/ChartSkeleton";
import { diferido } from "@/components/diferido";
import VarBadge from "@/components/VarBadge";
import CabeceraPagina from "@/components/ui/CabeceraPagina";
import { TarjetaAhorro } from "@/components/AhorroAcumulado";
import { Th, Td, TarjetaTabla, meses } from "@/components/ui/Tabla";
import { compararAños, variacionConFlecha, type FilaComparativa, type ResumenComparativa } from "@/lib/comparativa";

import { numero } from "@/lib/formato";
const ComparativaChart = diferido(() => import("@/components/ComparativaChart"), ChartSkeleton);
const ComparativaHCHPChart = diferido(() => import("@/components/ComparativaHCHPChart"), ChartSkeleton);

type TonoDato = "bien" | "mal" | "neutro";
const COLOR_DATO: Record<TonoDato, string> = { bien: "text-savings-700", mal: "text-red-600", neutro: "text-slate-800" };
const COLOR_ICONO: Record<TonoDato, string> = { bien: "text-savings-700", mal: "text-red-400", neutro: "text-slate-500" };

/** Bajar es bueno: tono de una variación (o neutro si no hay dato). */
const tonoDe = (v: number | undefined): TonoDato => (v === undefined ? "neutro" : v < 0 ? "bien" : "mal");

function TarjetaDato({ label, value, subLabel, tono, icono: Icono }: {
  label: string; value: string | null; subLabel?: string; tono: TonoDato; icono?: React.ElementType;
}) {
  return (
    <div className="rounded-2xl p-5 border border-slate-100 bg-white shadow-card-md panel-hover">
      <div className="flex items-center gap-1.5 mb-2">
        {Icono && <Icono className={`w-3.5 h-3.5 ${COLOR_ICONO[tono]}`} />}
        <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">{label}</p>
      </div>
      <p className={`text-3xl font-bold tabular-nums leading-none ${COLOR_DATO[tono]}`}>{value ?? "—"}</p>
      {subLabel && <p className="text-xs text-slate-500 mt-2">{subLabel}</p>}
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
        className="px-3 py-1.5 border border-slate-200 rounded-xl text-base sm:text-sm font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-400/30 focus:border-brand-400 min-h-[44px] sm:min-h-[36px]">
        {ANOS_DISPONIBLES.filter(y => y !== excluir).map(y => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  );
}

function Resumen({ r, year1, year2 }: { r: ResumenComparativa | null; year1: number; year2: number }) {
  const mesDestacado = (clave: "mejorMes" | "peorMes") =>
    r ? { value: MESES[r[clave].mes - 1], subLabel: `${variacionConFlecha(r[clave].v)} vs ${year1}` } : { value: null, subLabel: "Sin datos" };
  return (
    <div className="escalonado grid grid-cols-2 sm:grid-cols-4 gap-4">
      <TarjetaDato label="Var. media consumo" value={r && variacionConFlecha(r.varTotal)}
        subLabel={`${year2} vs ${year1} · ${r?.meses ?? 0}m`} tono={tonoDe(r?.varTotal)} />
      <TarjetaDato label="Var. media coste" value={r && variacionConFlecha(r.varCosto)}
        subLabel="impacto económico" tono={tonoDe(r?.varCosto)} />
      <TarjetaDato label="Mejor mes" icono={Award} tono="bien" {...mesDestacado("mejorMes")} />
      <TarjetaDato label="Peor mes" icono={Award} tono="mal" {...mesDestacado("peorMes")} />
    </div>
  );
}

/** Una cifra del año base (tenue, "—" si no hay) y otra del comparado (destacada). */
const base = (v: number) => (v ? numero(v, 2) : "—");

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
              <Td num fondo="brand" className="font-bold text-slate-800">{numero(d.total2, 2)}</Td>
              <Td alinear="right"><VarBadge pct={d.varTotal} parcial={d.parcial} /></Td>
              <Td alinear="right"><VarBadge pct={d.varHC} parcial={d.parcial} /></Td>
              <Td alinear="right"><VarBadge pct={d.varHP} parcial={d.parcial} /></Td>
              <Td num className="text-xs text-slate-500">{base(d.costo1)}</Td>
              <Td num fondo="brand" className="text-xs font-semibold text-slate-700">{numero(d.costo2, 2)}</Td>
              <Td extremo alinear="right"><VarBadge pct={d.varCosto} parcial={d.parcial} /></Td>
            </tr>
          ))}
        </tbody>
        {r && (
          <tfoot>
            <tr className="border-t-2 border-slate-200 bg-slate-50">
              <Td pie extremo><span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Acumulado</span></Td>
              <Td pie num className="font-bold text-slate-500">{numero(r.total1, 2)}</Td>
              <Td pie num className="font-bold text-slate-900">{numero(r.total2, 2)}</Td>
              <Td pie alinear="right"><VarBadge pct={r.varTotal} /></Td>
              <Td pie alinear="right"><VarBadge pct={r.varHC} /></Td>
              <Td pie alinear="right"><VarBadge pct={r.varHP} /></Td>
              <Td pie num className="text-xs font-bold text-slate-500">{numero(r.costo1, 2)}</Td>
              <Td pie num className="text-xs font-bold text-slate-900">{numero(r.costo2, 2)}</Td>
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
  const { filas, resumen } = useMemo(() => { const hoy = new Date(); return compararAños(k1, k2, { año: hoy.getFullYear(), mes: hoy.getMonth() + 1 }); }, [k1, k2]);

  return (
    <div className="escalonado space-y-7">
      <CabeceraPagina titulo="Comparativa interanual"
        descripcion={`Consumo y costes comparados · ${year1} vs ${year2}`}
        acciones={
          <div className="flex items-center gap-3 bg-white/70 backdrop-blur-md border border-slate-200/60 rounded-2xl px-4 py-3 shadow-card panel-hover flex-wrap">
            <SelectorAño etiqueta="Base" valor={year1} excluir={year2} onChange={setYear1} />
            <ArrowRight className="w-4 h-4 text-slate-500 flex-shrink-0" />
            <SelectorAño etiqueta="Comp." valor={year2} excluir={year1} onChange={setYear2} />
          </div>
        } />

      <Resumen r={resumen} year1={year1} year2={year2} />

      {resumen && (
        <div className="">
          <TarjetaAhorro icono={Award} titulo={`Ahorro total acumulado — ${year2} vs ${year1}`}
            valor={resumen.ahorro} decimales={2} unidad="€" nota={`${meses(resumen.meses)} comparados`} />
        </div>
      )}

      <div className="escalonado grid grid-cols-1 xl:grid-cols-2 gap-5">
        {(["consumo", "costo"] as const).map(modo => (
          <ComparativaChart key={modo} data={filas} mode={modo} year1={year1} year2={year2}
            title={`${modo === "consumo" ? "Consumo total (kWh)" : "Coste total (€)"} — ${year1} vs ${year2}`} />
        ))}
      </div>

      <div className="">
        <ComparativaHCHPChart data={filas} year1={year1} year2={year2} />
      </div>

      <div className="">
        <TablaComparativa filas={filas} r={resumen} year1={year1} year2={year2} />
      </div>
    </div>
  );
}
