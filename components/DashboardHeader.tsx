import { MESES } from "@/lib/data";
import Chips, { opcionesAño } from "@/components/ui/Chips";

import { numero } from "@/lib/formato";
export type Modo = "mes" | "acum";

const activo = "bg-slate-900 text-white shadow-sm";

function claseMes(seleccionado: boolean, conDatos: boolean) {
  if (seleccionado) return activo;
  if (conDatos) return "bg-slate-100 text-slate-600 hover:bg-slate-200";
  return "bg-slate-50 text-slate-300 cursor-not-allowed";
}

function SelectorPeriodo({ mesesConDatos, mes, mesActual, onMes, modo, onModo }: {
  mesesConDatos: Set<number>; mes: number; mesActual: number | null;
  onMes: (m: number) => void; modo: Modo; onModo: (m: Modo) => void;
}) {
  return (
    <div className="flex items-center gap-3 flex-wrap max-lg:justify-center">
      <div className="flex gap-2 flex-wrap max-lg:justify-center">
        {MESES.map((nombre, i) => {
          const num = i + 1;
          const seleccionado = mes === num;
          return (
            <button key={num} onClick={() => onMes(num)} disabled={!mesesConDatos.has(num)}
              className={`relative px-2.5 py-1 max-lg:min-h-[44px] rounded-lg text-xs font-bold transition-all duration-150 ${claseMes(seleccionado, mesesConDatos.has(num))}`}>
              {nombre.slice(0, 3)}
              {num === mesActual && !seleccionado && (
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-hc-500" />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex rounded-lg overflow-hidden border border-slate-200 text-xs font-bold flex-shrink-0">
        {([["mes", "Mes"], ["acum", "Acumulado"]] as const).map(([m, texto]) => (
          <button key={m} onClick={() => onModo(m)} aria-pressed={modo === m}
            className={`px-3 py-1 max-lg:min-h-[44px] transition-colors ${modo === m ? "bg-slate-900 text-white" : "bg-white text-slate-500 hover:bg-slate-50"}`}>
            {texto}
          </button>
        ))}
      </div>
    </div>
  );
}

type Props = {
  año: number; años: number[]; onAño: (a: number) => void;
  mes: number; mesesConDatos: Set<number>; mesActual: number | null; onMes: (m: number) => void;
  modo: Modo; onModo: (m: Modo) => void;
  tarifa?: { hc: number; hp: number };
};

export default function DashboardHeader({ año, años, onAño, mes, mesesConDatos, mesActual, onMes, modo, onModo, tarifa }: Props) {
  const nombreMes = MESES[mes - 1];
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-start">
        <div className="hidden lg:block" aria-hidden />
        <div className="text-center">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest font-mono">
            {modo === "mes" ? `${nombreMes} ${año}` : `Ene–${nombreMes} ${año}`}
          </p>
          <h1 className="titulo-pagina">Dashboard Energético</h1>
          <div className="h-1 w-12 rounded-full bg-gradient-to-r from-hc-500 to-hp-500 mt-2 mx-auto" />
        </div>
        <div className="flex items-center gap-3 flex-wrap justify-center lg:self-center lg:justify-end">
          {tarifa && (
            <>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-hc-700 bg-hc-50 border border-hc-200 px-2.5 py-1 rounded-lg">
                <span className="w-1.5 h-1.5 rounded-full bg-hc-500 inline-block" />
                HC {numero(tarifa.hc, 3)} €/kWh
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-hp-700 bg-hp-50 border border-hp-200 px-2.5 py-1 rounded-lg">
                <span className="w-1.5 h-1.5 rounded-full bg-hp-500 inline-block" />
                HP {numero(tarifa.hp, 3)} €/kWh
              </span>
            </>
          )}
          {años.length > 1 && <Chips etiqueta="Año" opciones={opcionesAño(años)} valor={año} onChange={onAño} className="flex gap-2 flex-shrink-0" />}
        </div>
      </div>
      <SelectorPeriodo mesesConDatos={mesesConDatos} mes={mes} mesActual={mesActual} onMes={onMes} modo={modo} onModo={onModo} />
    </div>
  );
}
