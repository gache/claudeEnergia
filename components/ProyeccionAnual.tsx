import { TrendingUp } from "lucide-react";
import type { ProyeccionAnual as Proyeccion, TotalesEnergia } from "@/lib/proyeccion";

import { numero } from "@/lib/formato";
import Tarjeta from "@/components/ui/Tarjeta";
type Celda = {
  label: string; labelCompleto: string; campo: keyof TotalesEnergia; decimales: number; unidad: string;
  caja: string; etiqueta: string; cifra: string; sufijo: string;
};

const CELDAS: Celda[] = [
  { label: "HC estimado año", labelCompleto: "HC año", campo: "hc",    decimales: 0, unidad: "kWh", caja: "bg-hc-50/50 border-hc-100", etiqueta: "text-hc-600",    cifra: "text-hc-700",      sufijo: "text-hc-600" },
  { label: "HP estimado año", labelCompleto: "HP año", campo: "hp",    decimales: 0, unidad: "kWh", caja: "bg-hp-50/50 border-hp-100", etiqueta: "text-hp-600",    cifra: "text-hp-700",      sufijo: "text-hp-600" },
  { label: "Total kWh año",   labelCompleto: "Total kWh año", campo: "kwh",   decimales: 0, unidad: "kWh", caja: "bg-white border-slate-100", etiqueta: "text-slate-500", cifra: "text-violet-700",  sufijo: "text-slate-500" },
  { label: "€ estimado año",  labelCompleto: "€ año", campo: "costo", decimales: 2, unidad: "€",   caja: "bg-white border-slate-100", etiqueta: "text-slate-500", cifra: "text-violet-700", sufijo: "text-slate-500" },
];

export default function ProyeccionAnual({ proyeccion: p, año }: { proyeccion: Proyeccion; año: number }) {
  const completo = p.mesesRestantes === 0;
  return (
    <Tarjeta acento="violet" sombra="ninguna" className="p-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-violet-600" />
          <h2 className="section-title text-lg">
            {completo ? `Total ${año}` : `Estimado ${año}`}
          </h2>
        </div>
        <span className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-lg">
          {completo ? "año completo" : <>{p.usaAñoAnterior ? `datos ${año - 1}` : "promedio"} · {p.mesesRestantes}m restantes</>}
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {CELDAS.map(c => (
          <div key={c.campo} className={`rounded-xl border p-4 ${c.caja}`}>
            <p className={`text-[10px] font-bold uppercase tracking-widest mb-1.5 ${c.etiqueta}`}>{completo ? c.labelCompleto : c.label}</p>
            <p className={`text-xl font-black tabular-nums leading-none ${c.cifra}`}>
              {numero(p.total[c.campo], c.decimales)}<span className={`text-xs font-normal ml-1 ${c.sufijo}`}>{c.unidad}</span>
            </p>
            {!completo && (
              <p className="text-[10px] text-slate-500 font-mono mt-1">
                {numero(p.acumulado[c.campo], c.decimales)} + ~{numero(p.restante[c.campo], c.decimales)}
              </p>
            )}
          </div>
        ))}
      </div>
    </Tarjeta>
  );
}
