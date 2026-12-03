import { Leaf, DollarSign } from "lucide-react";
import Tarjeta from "@/components/ui/Tarjeta";

import { numero } from "@/lib/formato";
/** Tarjeta de ahorro: verde si valor ≥ 0 (se ahorró), roja con "+" si se gastó más. */
export function TarjetaAhorro({ icono: Icono, titulo, valor, decimales, unidad, nota }: {
  icono: React.ElementType; titulo: string; valor: number; decimales: number; unidad: string; nota: string;
}) {
  const ahorra = valor >= 0;
  return (
    <Tarjeta acento={ahorra ? "savings" : "hp"} sombra="ninguna" className="p-3 sm:p-4 flex items-center gap-3 sm:gap-4 min-w-0">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${ahorra ? "bg-savings-100" : "bg-red-100"}`}>
        <Icono className={`w-5 h-5 ${ahorra ? "text-savings-600" : "text-red-500"}`} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{titulo}</p>
        <p className={`text-xl font-black tabular-nums ${ahorra ? "text-savings-700" : "text-red-600"}`}>
          {ahorra ? "" : "+"}{numero(Math.abs(valor), decimales)} {unidad}
        </p>
        <p className="text-[11px] text-slate-500 font-medium">{nota}</p>
      </div>
    </Tarjeta>
  );
}

/** Ahorro de enero al mes seleccionado frente al mismo periodo del año anterior (positivo = ahorro). */
export default function AhorroAcumulado({ kwh, eur, añoAnterior, nombreMes }: {
  kwh: number; eur: number; añoAnterior: number; nombreMes: string;
}) {
  return (
    <div className="">
      <h2 className="section-title mb-4">
        Ahorro acumulado — Ene–{nombreMes}
      </h2>
      <div className="grid grid-cols-2 gap-4">
        <TarjetaAhorro icono={Leaf} titulo={`Consumo vs ${añoAnterior}`} valor={kwh} decimales={0} unidad="kWh" nota={kwh >= 0 ? "menos consumo" : "más consumo"} />
        <TarjetaAhorro icono={DollarSign} titulo={`Ahorro en € vs ${añoAnterior}`} valor={eur} decimales={2} unidad="€" nota={eur >= 0 ? "gastado menos" : "gastado más"} />
      </div>
    </div>
  );
}
