"use client";

import dynamic from "next/dynamic";
import { useState, Suspense } from "react";
import { FileX, Download, AlertTriangle } from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";
import { ANOS_DISPONIBLES, MESES, calcularTotales, extremosPorCoste, KPIMensual } from "@/lib/data";
import { ratioHPHC, type Tarifa } from "@/lib/calculadora";
import { csvConsumo, descargarCSV } from "@/lib/csv";
import ChartSkeleton from "@/components/ChartSkeleton";
import TableSkeleton from "@/components/TableSkeleton";
import HeatmapCosto from "@/components/HeatmapCosto";
import Chips, { opcionesAño } from "@/components/ui/Chips";
import { meses } from "@/components/ui/Tabla";

const TablaConsumo = dynamic(() => import("@/components/TablaConsumo"), { ssr: false });
const ConsumoHCHPChart = dynamic(() => import("@/components/ConsumoHCHPChart"), { ssr: false, loading: () => <ChartSkeleton /> });
const CostoEvolucionChart = dynamic(() => import("@/components/CostoEvolucionChart"), { ssr: false, loading: () => <ChartSkeleton /> });
const EficienciaHCChart = dynamic(() => import("@/components/EficienciaHCChart"), { ssr: false, loading: () => <ChartSkeleton /> });

const OPCIONES_AÑO = opcionesAño(ANOS_DISPONIBLES);

function Separador() {
  return <div className="h-4 w-px bg-slate-200" />;
}

function FranjaTarifas({ año, tarifa, totales }: { año: number; tarifa: Tarifa; totales: { hc: number; hp: number } | null }) {
  const ratio = ratioHPHC(tarifa);
  return (
    <div className="flex flex-wrap gap-4 p-4 bg-white/70 backdrop-blur-md rounded-2xl border border-slate-100/40 shadow-card hover:shadow-card-md transition-shadow duration-300 items-center animate-slide-up" style={{ animationDelay: "50ms" }}>
      <span className="flex items-center gap-2 text-xs text-slate-500 font-medium"><span className="w-2 h-2 rounded-full bg-slate-300" />Tarifas {año}:</span>
      <span className="flex items-center gap-2 text-xs font-semibold text-hc-700 font-mono"><span className="w-2 h-2 rounded-full bg-hc-500" />HC {tarifa.hc.toFixed(3)} €/kWh</span>
      <span className="flex items-center gap-2 text-xs font-semibold text-hp-700 font-mono"><span className="w-2 h-2 rounded-full bg-hp-500" />HP {tarifa.hp.toFixed(3)} €/kWh</span>
      <Separador />
      <span className="text-xs text-slate-500 font-mono">Ratio HP/HC: {ratio === null ? "—" : ratio.toFixed(3)}×</span>
      {totales && (
        <>
          <Separador />
          <span className="text-xs text-slate-500 font-mono">HC total: <span className="font-semibold text-hc-700">{totales.hc.toFixed(3)} kWh</span></span>
          <span className="text-xs text-slate-500 font-mono">HP total: <span className="font-semibold text-hp-700">{totales.hp.toFixed(3)} kWh</span></span>
        </>
      )}
    </div>
  );
}

function TarjetaMes({ titulo, d, color }: { titulo: string; d: KPIMensual; color: string }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-4">
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">{titulo}</p>
      <p className={`text-lg font-bold tabular-nums ${color}`}>{MESES[d.mes - 1]}</p>
      <p className="text-sm font-semibold text-slate-700 tabular-nums mt-0.5">{d.costoTotal.toFixed(2)} €</p>
      <p className="text-xs text-slate-400 mt-1">{d.total.toFixed(1)} kWh</p>
    </div>
  );
}

function AlertaHP({ mesesHP, total }: { mesesHP: number; total: number }) {
  return (
    <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl px-5 py-4 animate-slide-up" style={{ animationDelay: "60ms" }}>
      <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-semibold text-red-800">Predomina tarifa HP — {mesesHP} de {total} meses</p>
        <p className="text-xs text-red-600 mt-0.5">
          Estás consumiendo más en horas punta (tarifa más cara). Considera desplazar cargas al horario HC para reducir costes. Usa el <a href="/calculadora" className="font-bold underline">Simulador</a> para estimar el ahorro.
        </p>
      </div>
    </div>
  );
}

function SinDatos({ año }: { año: number }) {
  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-slate-100/40 shadow-card hover:shadow-card-md transition-shadow duration-300 p-16 text-center animate-slide-up" style={{ animationDelay: "100ms" }}>
      <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
        <FileX className="w-8 h-8 text-slate-400" />
      </div>
      <p className="text-slate-600 font-semibold text-base">Sin datos para {año}</p>
      <p className="text-slate-500 text-sm mt-1">
        Ve a <a href="/registro" className="text-brand-600 font-semibold hover:underline">Registrar</a> para añadir consumo.
      </p>
    </div>
  );
}

function Graficos({ datos, previos, año }: { datos: KPIMensual[]; previos: KPIMensual[]; año: number }) {
  return (
    <>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 animate-slide-up" style={{ animationDelay: "100ms" }}>
        <Suspense fallback={<ChartSkeleton />}>
          <ConsumoHCHPChart data={datos} title={`Consumo HC/HP — ${año}`} prevData={previos} prevYear={año - 1} />
        </Suspense>
        <Suspense fallback={<ChartSkeleton />}>
          <CostoEvolucionChart data={datos} title={`Evolución de costes — ${año} (€)`} prevData={previos} prevYear={año - 1} />
        </Suspense>
      </div>
      <div className="animate-slide-up" style={{ animationDelay: "150ms" }}>
        <HeatmapCosto />
      </div>
      <div className="animate-slide-up" style={{ animationDelay: "200ms" }}>
        <Suspense fallback={<ChartSkeleton />}>
          <EficienciaHCChart data={datos} prevData={previos} year={año} />
        </Suspense>
      </div>
      <div className="animate-slide-up" style={{ animationDelay: "250ms" }}>
        <Suspense fallback={<TableSkeleton rows={5} />}>
          <TablaConsumo data={datos} />
        </Suspense>
      </div>
    </>
  );
}

export default function HistorialPage() {
  const { getByYear, getTarifa } = useEnergy();
  const [año, setAño] = useState(new Date().getFullYear());

  const datos = getByYear(año);
  const hayDatos = datos.length > 0;
  const { totalKwh, totalCosto, totalHC, totalHP, ventajaMeses } = calcularTotales(datos);
  const mesesHP = datos.length - ventajaMeses;
  const extremos = extremosPorCoste(datos);

  return (
    <div className="space-y-7 animate-fade-in">
      <div className="flex items-start justify-between gap-4 flex-wrap animate-slide-up">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge bg-slate-100 text-slate-600 border border-slate-200">{meses(datos.length)}</span>
            {ventajaMeses > 0 && <span className="badge badge-hc">{ventajaMeses}m HC</span>}
            {mesesHP > 0 && <span className="badge badge-hp">{mesesHP}m HP</span>}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 leading-tight">Historial de consumo</h1>
          <p className="text-slate-500 text-sm mt-1">
            {hayDatos
              ? `${año} · ${totalKwh.toFixed(3)} kWh consumidos · ${totalCosto.toFixed(3)} € facturado`
              : `${año} — sin registros disponibles`}
          </p>
        </div>

        <div className="flex gap-2 flex-wrap items-center">
          {hayDatos && (
            <button onClick={() => descargarCSV(csvConsumo(datos), `consumo-energia-${año}.csv`)} className="btn-secondary flex items-center gap-2 text-xs">
              <Download className="w-3.5 h-3.5" />
              Exportar CSV
            </button>
          )}
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Año:</span>
          <Chips etiqueta="Año" opciones={OPCIONES_AÑO} valor={año} onChange={setAño} variante="grande" className="flex gap-2 flex-wrap" />
        </div>
      </div>

      <FranjaTarifas año={año} tarifa={getTarifa(año, 1)} totales={hayDatos ? { hc: totalHC, hp: totalHP } : null} />

      {mesesHP > datos.length / 2 && <AlertaHP mesesHP={mesesHP} total={datos.length} />}

      {datos.length > 1 && extremos && (
        <div className="grid grid-cols-2 gap-4 animate-slide-up" style={{ animationDelay: "75ms" }}>
          <TarjetaMes titulo="Mejor mes" d={extremos.mejor} color="text-emerald-600" />
          <TarjetaMes titulo="Peor mes" d={extremos.peor} color="text-hp-600" />
        </div>
      )}

      {hayDatos ? <Graficos datos={datos} previos={getByYear(año - 1)} año={año} /> : <SinDatos año={año} />}
    </div>
  );
}
