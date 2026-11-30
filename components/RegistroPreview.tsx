import { Calculator } from "lucide-react";
import type { KPIMensual } from "@/lib/data";
import { MESES } from "@/lib/data";

type Dato = { label: string; valor: number; unidad: "kWh" | "€"; color: string };

function datos(k: KPIMensual): Dato[] {
  return [
    { label: "Consumo HC",    valor: k.hc,         unidad: "kWh", color: "text-hc-700" },
    { label: "Consumo HP",    valor: k.hp,         unidad: "kWh", color: "text-hp-700" },
    { label: "Consumo total", valor: k.total,      unidad: "kWh", color: "text-indigo-700" },
    { label: "Coste HC",      valor: k.costoHC,    unidad: "€",   color: "text-hc-700" },
    { label: "Coste HP",      valor: k.costoHP,    unidad: "€",   color: "text-hp-700" },
    { label: "Coste total",   valor: k.costoTotal, unidad: "€",   color: "text-violet-700" },
  ];
}

const tarjeta = "bg-white rounded-xl p-4 border border-slate-100";
const etiqueta = "text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5";

export default function RegistroPreview({ kpi }: { kpi: KPIMensual }) {
  return (
    <div className="bg-white rounded-2xl shadow-card-md border border-slate-100 overflow-hidden animate-slide-up" style={{ animationDelay: "100ms" }}>
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
        <div className="w-6 h-6 rounded-lg bg-brand-50 flex items-center justify-center">
          <Calculator className="w-3.5 h-3.5 text-brand-600" />
        </div>
        <span className="text-sm font-semibold text-slate-700">
          Vista previa — {MESES[kpi.mes - 1]} {kpi.año}
        </span>
        <span className="ml-auto badge bg-slate-50 text-slate-500 border border-slate-200">
          Cálculo en tiempo real
        </span>
      </div>

      <div className="p-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {datos(kpi).map(d => (
          <div key={d.label} className={tarjeta}>
            <p className={etiqueta}>{d.label}</p>
            <p className={`text-xl font-bold tabular-nums ${d.color}`}>
              {d.valor.toFixed(3)}
              <span className="text-xs font-normal ml-1 text-slate-400">{d.unidad}</span>
            </p>
          </div>
        ))}

        <div className={tarjeta}>
          <p className={etiqueta}>% HC / % HP</p>
          <p className="text-xl font-bold tabular-nums">
            <span className="text-hc-600">{kpi.pctHC.toFixed(1)}%</span>
            <span className="text-slate-300 mx-1">/</span>
            <span className="text-hp-600">{kpi.pctHP.toFixed(1)}%</span>
          </p>
        </div>

        <div className={tarjeta}>
          <p className={etiqueta}>Dif. HP − HC</p>
          <p className={`text-xl font-bold tabular-nums ${kpi.difHCHP > 0 ? "text-hp-700" : "text-hc-700"}`}>
            {Math.abs(kpi.difHCHP).toFixed(3)}
            <span className="text-xs font-normal ml-1 text-slate-400">kWh</span>
          </p>
        </div>
      </div>

      <div className="px-5 pb-5">
        <div className="flex h-2 rounded-full overflow-hidden bg-slate-100 gap-0.5">
          <div className="bg-hc-500 rounded-l-full transition-all duration-500" style={{ width: `${kpi.pctHC}%` }} />
          <div className="bg-hp-500 rounded-r-full transition-all duration-500" style={{ width: `${kpi.pctHP}%` }} />
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-xs text-hc-600 font-semibold">HC {kpi.pctHC.toFixed(1)}%</span>
          <span className="text-xs text-hp-600 font-semibold">HP {kpi.pctHP.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}
