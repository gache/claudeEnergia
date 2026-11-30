import { TrendingDown } from "lucide-react";
import { desplazarCarga, type Consumo, type Tarifa } from "@/lib/calculadora";

type Props = { consumo: Consumo; tarifa: Tarifa; kwh: number; onChange: (kwh: number) => void };

export default function DesplazamientoCarga({ consumo, tarifa, kwh, onChange }: Props) {
  const r = desplazarCarga(consumo, tarifa, kwh);
  const ahorra = r.ahorro > 0;

  return (
    <div className="bg-white rounded-2xl shadow-card-md border border-slate-100 overflow-hidden animate-slide-up" style={{ animationDelay: "100ms" }}>
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
        <TrendingDown className="w-4 h-4 text-savings-600" />
        <h2 className="section-title text-base">Desplazamiento de carga HP → HC</h2>
      </div>
      <div className="p-5 space-y-5">
        <div>
          <div className="flex justify-between mb-2">
            <label htmlFor="desplazar" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Desplazar de HP a HC
            </label>
            <span className="text-sm font-bold text-slate-700 tabular-nums font-mono">{kwh.toFixed(1)} kWh</span>
          </div>
          <input
            id="desplazar"
            type="range" min={0} max={consumo.hp} step={0.5}
            value={kwh}
            onChange={e => onChange(parseFloat(e.target.value))}
            className="w-full accent-savings-600 cursor-pointer"
          />
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-slate-400">0 kWh</span>
            <span className="text-[10px] text-slate-400">{consumo.hp.toFixed(1)} kWh (todo HP)</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-hc-50 border border-hc-100 p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-hc-400 mb-1.5">HC resultante</p>
            <p className="text-xl font-bold text-hc-700 tabular-nums">
              {r.hc.toFixed(3)} <span className="text-xs font-normal text-hc-400">kWh</span>
            </p>
          </div>
          <div className="rounded-xl bg-hp-50 border border-hp-100 p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-hp-400 mb-1.5">HP resultante</p>
            <p className="text-xl font-bold text-hp-700 tabular-nums">
              {r.hp.toFixed(3)} <span className="text-xs font-normal text-hp-400">kWh</span>
            </p>
          </div>
        </div>

        <div className={`rounded-xl p-4 border flex items-center justify-between ${ahorra ? "bg-savings-50 border-savings-200" : "bg-slate-50 border-slate-200"}`}>
          <div>
            <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${ahorra ? "text-savings-500" : "text-slate-400"}`}>
              {ahorra ? "Ahorro estimado" : "Sin ahorro"}
            </p>
            <p className={`text-2xl font-bold tabular-nums ${ahorra ? "text-savings-700" : "text-slate-400"}`}>
              {ahorra ? "-" : ""}{Math.abs(r.ahorro).toFixed(3)} €
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Coste con desplazamiento: {r.costo.toFixed(3)} € vs {r.costoActual.toFixed(3)} € actual
            </p>
          </div>
          {ahorra && (
            <div className="text-right">
              <p className="text-xs text-savings-600 font-semibold">Anual estimado</p>
              <p className="text-lg font-bold text-savings-700">{(r.ahorro * 12).toFixed(2)} €</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
