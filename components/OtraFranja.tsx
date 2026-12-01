import { ArrowLeftRight } from "lucide-react";
import { aOtraFranja, type Consumo, type Tarifa } from "@/lib/calculadora";
import { conSigno } from "@/lib/formato";

type Banda = "hc" | "hp";
const NOMBRE: Record<Banda, string> = { hc: "HC", hp: "HP" };
const OTRA: Record<Banda, Banda> = { hc: "hp", hp: "hc" };
// Clases literales para que Tailwind las detecte.
const COLOR: Record<Banda, string> = { hc: "text-hc-700", hp: "text-hp-700" };

function Fila({ banda, kwh, actual, enOtra, diferencia }: { banda: Banda; kwh: number; actual: number; enOtra: number; diferencia: number }) {
  const otra = OTRA[banda];
  return (
    <div className="py-3 border-b border-slate-50 last:border-0">
      <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${COLOR[banda]}`}>
        Tus {kwh.toFixed(1)} kWh en {NOMBRE[banda]}
      </p>
      <p className="text-sm text-slate-500">
        Ahora cuestan <span className="font-bold font-mono text-slate-700">{actual.toFixed(3)} €</span>.
        A precio {NOMBRE[otra]} costarían <span className={`font-bold font-mono ${COLOR[otra]}`}>{enOtra.toFixed(3)} €</span>
        {" "}(<span className={`font-bold font-mono ${diferencia > 0 ? "text-hp-700" : "text-savings-700"}`}>{conSigno(diferencia, 3)} €</span>).
      </p>
    </div>
  );
}

/** El consumo de cada franja valorado al precio de la otra: HC a precio HP y HP a precio HC. */
export default function OtraFranja({ consumo, tarifa }: { consumo: Consumo; tarifa: Tarifa }) {
  const r = aOtraFranja(consumo, tarifa);
  return (
    <div className="bg-white rounded-2xl shadow-card-md border border-slate-100 overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
        <ArrowLeftRight className="w-4 h-4 text-brand-500" />
        <h2 className="section-title text-base">Mismo consumo en la otra franja</h2>
      </div>
      <div className="px-5 py-1">
        {(["hc", "hp"] as const).filter(b => r[b].kwh > 0).map(b => <Fila key={b} banda={b} {...r[b]} />)}
      </div>
    </div>
  );
}
