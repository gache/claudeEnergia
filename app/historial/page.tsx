"use client";

import { useState } from "react";
import { FileX, Download, AlertTriangle } from "lucide-react";
import { useEnergy } from "@/lib/EnergyContext";
import { ANOS_DISPONIBLES, MESES, calcularTotales, extremosPorCoste, KPIMensual } from "@/lib/data";
import { ratioHPHC, type Tarifa } from "@/lib/calculadora";
import { csvConsumo, descargarCSV } from "@/lib/csv";
import ChartSkeleton from "@/components/ChartSkeleton";
import TableSkeleton from "@/components/TableSkeleton";
import HeatmapCosto from "@/components/HeatmapCosto";
import { diferido } from "@/components/diferido";
import Chips, { opcionesAño } from "@/components/ui/Chips";
import { meses } from "@/components/ui/Tabla";
import CabeceraPagina from "@/components/ui/CabeceraPagina";

import { euros, kwhTexto, numero } from "@/lib/formato";
const TablaConsumo = diferido(() => import("@/components/TablaConsumo"), TableSkeleton);
const ConsumoHCHPChart = diferido(() => import("@/components/ConsumoHCHPChart"), ChartSkeleton);
const CostoEvolucionChart = diferido(() => import("@/components/CostoEvolucionChart"), ChartSkeleton);
const EficienciaHCChart = diferido(() => import("@/components/EficienciaHCChart"), ChartSkeleton);

const OPCIONES_AÑO = opcionesAño(ANOS_DISPONIBLES);

function Separador() {
  return <div className="h-4 w-px bg-slate-200" />;
}

function FranjaTarifas({ año, tarifa, totales }: { año: number; tarifa: Tarifa; totales: { hc: number; hp: number } | null }) {
  const ratio = ratioHPHC(tarifa);
  return (
    <div className="flex flex-wrap gap-4 p-4 bg-white/70 backdrop-blur-md rounded-2xl border border-slate-100/40 shadow-card panel-hover items-center">
      <span className="flex items-center gap-2 text-xs text-slate-500 font-medium"><span className="w-2 h-2 rounded-full bg-slate-300" />Tarifas {año}:</span>
      <span className="flex items-center gap-2 text-xs font-semibold text-hc-700 font-mono"><span className="w-2 h-2 rounded-full bg-hc-500" />HC {numero(tarifa.hc, 3)} €/kWh</span>
      <span className="flex items-center gap-2 text-xs font-semibold text-hp-700 font-mono"><span className="w-2 h-2 rounded-full bg-hp-500" />HP {numero(tarifa.hp, 3)} €/kWh</span>
      <Separador />
      <span className="text-xs text-slate-500 font-mono">Ratio HP/HC: {ratio === null ? "—" : numero(ratio, 3)}×</span>
      {totales && (
        <>
          <Separador />
          <span className="text-xs text-slate-500 font-mono">HC total: <span className="font-semibold text-hc-700">{kwhTexto(totales.hc)}</span></span>
          <span className="text-xs text-slate-500 font-mono">HP total: <span className="font-semibold text-hp-700">{kwhTexto(totales.hp)}</span></span>
        </>
      )}
    </div>
  );
}

function TarjetaMes({ titulo, d, color }: { titulo: string; d: KPIMensual; color: string }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-4">
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">{titulo}</p>
      <p className={`text-lg font-bold tabular-nums ${color}`}>{MESES[d.mes - 1]}</p>
      <p className="text-sm font-semibold text-slate-700 tabular-nums mt-0.5">{euros(d.costoTotal)}</p>
      <p className="text-xs text-slate-500 mt-1">{kwhTexto(d.total)}</p>
    </div>
  );
}

function AlertaHP({ mesesHP, total }: { mesesHP: number; total: number }) {
  return (
    <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl px-5 py-4">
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
    <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-slate-100/40 shadow-card panel-hover p-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
        <FileX className="w-8 h-8 text-slate-500" />
      </div>
      <p className="text-slate-600 font-semibold text-base">Sin datos para {año}</p>
      <p className="text-slate-500 text-sm mt-1">
        Ve a <a href="/registro" className="text-brand-600 font-semibold hover:underline">Registrar</a> para añadir consumo.
      </p>
    </div>
  );
}

function Graficos({ datos, previos, año, mesEnCurso }: { datos: KPIMensual[]; previos: KPIMensual[]; año: number; mesEnCurso?: number }) {
  return (
    <>
      <div className="escalonado grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ConsumoHCHPChart data={datos} title={`Consumo HC/HP — ${año}`} prevData={previos} prevYear={año - 1} />
        <CostoEvolucionChart data={datos} title={`Evolución de costes — ${año} (€)`} prevData={previos} prevYear={año - 1} />
      </div>
      <div className="">
        <HeatmapCosto />
      </div>
      <div className="">
        <EficienciaHCChart data={datos} prevData={previos} year={año} />
      </div>
      <div className="">
        <TablaConsumo data={datos} mesEnCurso={mesEnCurso} />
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
  // El mes en curso es parcial: no puede ser "el mejor mes" solo porque aún ha gastado poco.
  const hoy = new Date();
  const mesEnCurso = año === hoy.getFullYear() ? hoy.getMonth() + 1 : undefined;
  const cerrados = datos.filter(d => d.mes !== mesEnCurso);
  const extremos = extremosPorCoste(cerrados);

  return (
    <div className="escalonado space-y-7">
      <CabeceraPagina titulo="Historial de consumo"
        descripcion={hayDatos
          ? `${año} · ${kwhTexto(totalKwh)} consumidos · ${euros(totalCosto)} facturado`
          : `${año} — sin registros disponibles`}
        acciones={
          <div className="flex flex-col gap-3 items-center lg:items-end">
            {hayDatos && (
              <button onClick={() => descargarCSV(csvConsumo(datos), `consumo-energia-${año}.csv`)} className="btn-secondary flex items-center gap-2 text-xs">
                <Download className="w-3.5 h-3.5" />
                Exportar CSV
              </button>
            )}
            <Chips etiqueta="Año" opciones={OPCIONES_AÑO} valor={año} onChange={setAño} variante="grande" className="flex gap-2 flex-wrap justify-center lg:justify-end" />
          </div>
        } />

      <FranjaTarifas año={año} tarifa={getTarifa(año, 1)} totales={hayDatos ? { hc: totalHC, hp: totalHP } : null} />

      {mesesHP > datos.length / 2 && <AlertaHP mesesHP={mesesHP} total={datos.length} />}

      {cerrados.length > 1 && extremos && (
        <div className="escalonado grid grid-cols-2 gap-4">
          <TarjetaMes titulo="Mejor mes" d={extremos.mejor} color="text-savings-600" />
          <TarjetaMes titulo="Peor mes" d={extremos.peor} color="text-hp-600" />
        </div>
      )}

      {hayDatos ? <Graficos datos={datos} previos={getByYear(año - 1)} año={año} mesEnCurso={mesEnCurso} /> : <SinDatos año={año} />}
    </div>
  );
}
