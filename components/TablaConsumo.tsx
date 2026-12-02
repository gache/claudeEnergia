"use client";

import { KPIMensual, MESES, calcularTotales } from "@/lib/data";
import VarBadge from "@/components/VarBadge";
import { Th, Td, TarjetaTabla, meses } from "@/components/ui/Tabla";
import { variacion } from "@/lib/proyeccion";

import { numero } from "@/lib/formato";
type Props = {
  data: KPIMensual[];
  showVarPct?: boolean;
  /** Mes que aún no ha terminado: en vez de una variación, muestra "en curso". */
  mesEnCurso?: number;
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

export default function TablaConsumo({ data, showVarPct = true, mesEnCurso }: Props) {
  const { totalHC, totalHP, totalKwh, totalCostoHC, totalCostoHP, totalCosto, sumPctHC, sumPctHP } = calcularTotales(data);
  const avgPctHC = data.length > 0 ? sumPctHC / data.length : 0;
  const avgPctHP = data.length > 0 ? sumPctHP / data.length : 0;

  return (
    <TarjetaTabla titulo="Detalle mensual" puntos={["bg-hc-400", "bg-hp-400"]} insignia={meses(data.length)}>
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
        <tbody>
          {data.map((d, i) => {
            const isHC = d.ventajaHC;
            return (
              <tr key={`${d.año}-${d.mes}`} className="group border-b border-slate-50 hover:bg-slate-50/60 transition-colors duration-100">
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
                {showVarPct && <Td extremo alinear="right"><VarBadge pct={variacion(d.total, data[i - 1]?.total)} parcial={d.mes === mesEnCurso} /></Td>}
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-slate-200 bg-gradient-to-r from-slate-50 to-white">
            <Td pie extremo><span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Acumulado</span></Td>
            <Td pie num fondo="hc" className="font-bold text-hc-700">{numero(totalHC, 2)}</Td>
            <Td pie num fondo="hp" className="font-bold text-hp-700">{numero(totalHP, 2)}</Td>
            <Td pie num className="font-bold text-slate-900">{numero(totalKwh, 2)}</Td>
            <Td pie num fondo="hc" className="text-xs font-bold text-hc-700">{numero(totalCostoHC, 2)}</Td>
            <Td pie num fondo="hp" className="text-xs font-bold text-hp-700">{numero(totalCostoHP, 2)}</Td>
            <Td pie num className="text-xs font-bold text-slate-900">{numero(totalCosto, 2)}</Td>
            <Td pie alinear="center"><SplitBar pctHC={avgPctHC} pctHP={avgPctHP} /></Td>
            {showVarPct && <Td pie num extremo className="text-xs text-slate-500">—</Td>}
          </tr>
        </tfoot>
      </table>
    </TarjetaTabla>
  );
}
