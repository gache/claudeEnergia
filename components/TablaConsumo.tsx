"use client";

import { KPIMensual, MESES, fmt, calcularTotales } from "@/lib/data";
import VarBadge from "@/components/VarBadge";
import { Th, Td, TarjetaTabla, meses } from "@/components/ui/Tabla";
import { variacion } from "@/lib/proyeccion";

type Props = {
  data: KPIMensual[];
  showVarPct?: boolean;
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

export default function TablaConsumo({ data, showVarPct = true }: Props) {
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
                <Td num fondo="hc" className="font-semibold text-hc-700">{d.hc.toFixed(3)}</Td>
                <Td num fondo="hp" className="font-semibold text-hp-700">{d.hp.toFixed(3)}</Td>
                <Td num className="font-bold text-slate-800">{d.total.toFixed(3)}</Td>
                <Td num fondo="hc" className="text-xs text-hc-600">{fmt(d.costoHC)}</Td>
                <Td num fondo="hp" className="text-xs text-hp-600">{fmt(d.costoHP)}</Td>
                <Td num className="text-xs font-bold text-slate-700">{fmt(d.costoTotal)}</Td>
                <Td alinear="center"><SplitBar pctHC={d.pctHC} pctHP={d.pctHP} /></Td>
                {showVarPct && <Td extremo alinear="right"><VarBadge pct={variacion(d.total, data[i - 1]?.total)} /></Td>}
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-slate-200 bg-gradient-to-r from-slate-50 to-white">
            <Td pie extremo><span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Acumulado</span></Td>
            <Td pie num fondo="hc" className="font-bold text-hc-700">{totalHC.toFixed(3)}</Td>
            <Td pie num fondo="hp" className="font-bold text-hp-700">{totalHP.toFixed(3)}</Td>
            <Td pie num className="font-bold text-slate-900">{totalKwh.toFixed(3)}</Td>
            <Td pie num fondo="hc" className="text-xs font-bold text-hc-700">{fmt(totalCostoHC)}</Td>
            <Td pie num fondo="hp" className="text-xs font-bold text-hp-700">{fmt(totalCostoHP)}</Td>
            <Td pie num className="text-xs font-bold text-slate-900">{fmt(totalCosto)}</Td>
            <Td pie alinear="center"><SplitBar pctHC={avgPctHC} pctHP={avgPctHP} /></Td>
            {showVarPct && <Td pie num extremo className="text-xs text-slate-400">—</Td>}
          </tr>
        </tfoot>
      </table>
    </TarjetaTabla>
  );
}
