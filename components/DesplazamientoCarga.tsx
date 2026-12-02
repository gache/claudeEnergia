import { TrendingDown } from "lucide-react";
import { desplazarCarga, type Consumo, type Tarifa } from "@/lib/calculadora";
import CajaResultado from "@/components/ui/CajaResultado";

import { euros, numero } from "@/lib/formato";
type Props = { consumo: Consumo; tarifa: Tarifa; kwh: number; onChange: (kwh: number) => void };

export default function DesplazamientoCarga({ consumo, tarifa, kwh, onChange }: Props) {
  const r = desplazarCarga(consumo, tarifa, kwh);

  return (
    <div className="bg-white rounded-2xl shadow-card-md border border-slate-100 overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
        <TrendingDown className="w-4 h-4 text-savings-600" />
        <h2 className="section-title text-lg">Desplazamiento de carga HP → HC</h2>
      </div>
      <div className="p-5 space-y-5">
        <div>
          <div className="flex justify-between mb-2">
            <label htmlFor="desplazar" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Desplazar de HP a HC
            </label>
            <span className="text-sm font-bold text-slate-700 tabular-nums font-mono">{numero(kwh, 1)} kWh</span>
          </div>
          <input
            id="desplazar"
            type="range" min={0} max={consumo.hp} step={0.5}
            value={kwh}
            onChange={e => onChange(parseFloat(e.target.value))}
            className="w-full max-sm:h-11 accent-savings-600 cursor-pointer"
          />
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-slate-500">0 kWh</span>
            <span className="text-[10px] text-slate-500">{numero(consumo.hp, 1)} kWh (todo HP)</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-hc-50 border border-hc-100 p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-hc-600 mb-1.5">HC resultante</p>
            <p className="text-xl font-bold text-hc-700 tabular-nums">
              {numero(r.hc, 2)} <span className="text-xs font-normal text-hc-600">kWh</span>
            </p>
          </div>
          <div className="rounded-xl bg-hp-50 border border-hp-100 p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-hp-600 mb-1.5">HP resultante</p>
            <p className="text-xl font-bold text-hp-700 tabular-nums">
              {numero(r.hp, 2)} <span className="text-xs font-normal text-hp-600">kWh</span>
            </p>
          </div>
        </div>

        <CajaResultado
          diferencia={r.diferencia}
          titulos={{ ahorro: "Ahorro estimado", extra: "Coste adicional", igual: "Sin ahorro" }}
          detalle={`Coste con desplazamiento: ${euros(r.costo)} vs ${euros(r.costoActual)} actual`}
        />
      </div>
    </div>
  );
}
