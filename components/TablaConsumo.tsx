"use client";

import { useState } from "react";
import Chips, { opcionesAño } from "@/components/ui/Chips";
import { KPIMensual, MESES, calcularTotales } from "@/lib/data";
import VarBadge from "@/components/VarBadge";
import { Th, Td, TarjetaTabla } from "@/components/ui/Tabla";
import { variacion } from "@/lib/proyeccion";

import { numero } from "@/lib/formato";
type Props = {
  data: KPIMensual[];
  showVarPct?: boolean;
  /** Mes que aún no ha terminado: en vez de una variación, muestra "en curso". */
  mesEnCurso?: number;
  /** Año de ese mes en curso (por defecto, el último año de `data`). */
  añoEnCurso?: number;
};

function SplitBar({ pctHC, pctHP }: { pctHC: number; pctHP: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[10px] font-bold text-hc-600 tabular-nums w-8 text-right">{pctHC.toFixed(0)}%</span>
      <div className="flex h-1.5 w-16 rounded-full overflow-hidden bg-slate-100">
        <div className="bg-hc-400 transition-all duration-500" style={{ width: `${pctHC}%` }} />
        <div className="bg-hp-400 transition-all duration-500" style={{ width: `${pctHP}%` }} />
      </div>
      <span className="text-[10px] font-bold text-hp-600 tabular-nums w-8">{pctHP.toFixed(0)}%</span>
    </div>
  );
}

function FilaMes({ d, previo, showVarPct, parcial }: { d: KPIMensual; previo?: KPIMensual; showVarPct: boolean; parcial: boolean }) {
  const isHC = d.ventajaHC;
  return (
    <tr className="group border-b border-slate-50 hover:bg-slate-50/60 transition-colors duration-100">
      <Td extremo>
        <div className="flex items-center gap-3">
          <div className={`w-1 h-6 rounded-full flex-shrink-0 ${isHC ? "bg-hc-400" : "bg-hp-400"}`} />
          <div>
            <span className="font-bold text-slate-800">{MESES[d.mes - 1]}</span>
            <span className={`ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isHC ? "bg-hc-50 text-hc-600" : "bg-hp-50 text-hp-600"}`}>
              {isHC ? "HC" : "HP"}
            </span>
          </div>
        </div>
      </Td>
      <Td num fondo="hc" className="font-semibold text-hc-700">{numero(d.hc, 2)}</Td>
      <Td num fondo="hp" className="font-semibold text-hp-700">{numero(d.hp, 2)}</Td>
      <Td num className="font-bold text-slate-800">{numero(d.total, 2)}</Td>
      <Td num fondo="hc" className="text-xs text-hc-600">{numero(d.costoHC, 2)}</Td>
      <Td num fondo="hp" className="text-xs text-hp-600">{numero(d.costoHP, 2)}</Td>
      <Td num className="text-xs font-bold text-slate-700">{numero(d.costoTotal, 2)}</Td>
      <Td alinear="center"><SplitBar pctHC={d.pctHC} pctHP={d.pctHP} /></Td>
      {showVarPct && <Td extremo alinear="right"><VarBadge pct={variacion(d.total, previo?.total)} parcial={parcial} /></Td>}
    </tr>
  );
}

function FilaAcumulado({ filas, etiqueta, showVarPct }: { filas: KPIMensual[]; etiqueta: string; showVarPct: boolean }) {
  const t = calcularTotales(filas);
  const pctHC = filas.length > 0 ? t.sumPctHC / filas.length : 0;
  const pctHP = filas.length > 0 ? t.sumPctHP / filas.length : 0;
  return (
    <tr className="border-t-2 border-slate-200 bg-gradient-to-r from-slate-50 to-white">
      <Td pie extremo><span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{etiqueta}</span></Td>
      <Td pie num fondo="hc" className="font-bold text-hc-700">{numero(t.totalHC, 2)}</Td>
      <Td pie num fondo="hp" className="font-bold text-hp-700">{numero(t.totalHP, 2)}</Td>
      <Td pie num className="font-bold text-slate-900">{numero(t.totalKwh, 2)}</Td>
      <Td pie num fondo="hc" className="text-xs font-bold text-hc-700">{numero(t.totalCostoHC, 2)}</Td>
      <Td pie num fondo="hp" className="text-xs font-bold text-hp-700">{numero(t.totalCostoHP, 2)}</Td>
      <Td pie num className="text-xs font-bold text-slate-900">{numero(t.totalCosto, 2)}</Td>
      <Td pie alinear="center"><SplitBar pctHC={pctHC} pctHP={pctHP} /></Td>
      {showVarPct && <Td pie num extremo className="text-xs text-slate-500">—</Td>}
    </tr>
  );
}

/** Detalle mensual: un selector de año y la tabla del año elegido (por defecto, el año en curso o el último con datos). */
export default function TablaConsumo({ data, showVarPct = true, mesEnCurso, añoEnCurso }: Props) {
  const años = [...new Set(data.map(d => d.año))].sort((a, b) => b - a);
  const añoParcial = añoEnCurso ?? años[0] ?? 0;
  const [elegido, setElegido] = useState(() => (años.includes(añoParcial) ? añoParcial : años[0] ?? 0));
  const año = años.includes(elegido) ? elegido : años[0] ?? 0;

  const cronologico = [...data].sort((a, b) => a.año - b.año || a.mes - b.mes);
  const anterior = new Map(cronologico.map((d, i) => [`${d.año}-${d.mes}`, cronologico[i - 1]]));
  const filas = cronologico.filter(d => d.año === año);

  return (
    <TarjetaTabla titulo="Detalle mensual" puntos={["bg-hc-400", "bg-hp-400"]}
      controles={años.length > 1 && <Chips etiqueta="Año de la tabla" opciones={opcionesAño([...años].reverse())} valor={año} onChange={setElegido} />}>
      <table className="w-full text-sm min-w-[820px]" aria-label="Detalle mensual de consumo energético">
        <thead className="sticky top-0 z-10">
          <tr>
            <Th alinear="left" extremo>Mes</Th>
            <Th tono="hc">HC kWh</Th>
            <Th tono="hp">HP kWh</Th>
            <Th>Total kWh</Th>
            <Th tono="hc">€ HC</Th>
            <Th tono="hp">€ HP</Th>
            <Th>€ Total</Th>
            <Th alinear="center">HC / HP</Th>
            {showVarPct && <Th extremo>Var%</Th>}
          </tr>
        </thead>
        <tbody key={año} className="animate-aparecer">
          {filas.map(d => (
            <FilaMes key={`${d.año}-${d.mes}`} d={d} previo={anterior.get(`${d.año}-${d.mes}`)} showVarPct={showVarPct}
              parcial={d.año === añoParcial && d.mes === mesEnCurso} />
          ))}
          <FilaAcumulado filas={filas} etiqueta="Acumulado" showVarPct={showVarPct} />
        </tbody>
      </table>
    </TarjetaTabla>
  );
}
