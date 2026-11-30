import { Leaf, DollarSign } from "lucide-react";

const JAKARTA = { fontFamily: "var(--font-jakarta, sans-serif)" };

/** Tarjeta de ahorro: verde si valor ≥ 0 (se ahorró), roja con "+" si se gastó más. */
export function TarjetaAhorro({ icono: Icono, titulo, valor, decimales, unidad, nota }: {
  icono: React.ElementType; titulo: string; valor: number; decimales: number; unidad: string; nota: string;
}) {
  const ahorra = valor >= 0;
  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${ahorra ? "bg-emerald-100" : "bg-red-100"}`}>
        <Icono className={`w-5 h-5 ${ahorra ? "text-emerald-600" : "text-red-500"}`} />
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{titulo}</p>
        <p className={`text-xl font-black tabular-nums ${ahorra ? "text-emerald-700" : "text-red-600"}`}>
          {ahorra ? "" : "+"}{Math.abs(valor).toFixed(decimales)} {unidad}
        </p>
        <p className="text-[11px] text-slate-400 font-medium">{nota}</p>
      </div>
    </div>
  );
}

/** Ahorro de enero al mes seleccionado frente al mismo periodo del año anterior (positivo = ahorro). */
export default function AhorroAcumulado({ kwh, eur, añoAnterior, nombreMes }: {
  kwh: number; eur: number; añoAnterior: number; nombreMes: string;
}) {
  return (
    <div className="animate-slide-up" style={{ animationDelay: "325ms" }}>
      <h2 className="text-xl font-black text-slate-900 tracking-tight mb-4" style={JAKARTA}>
        Ahorro acumulado — Ene–{nombreMes}
      </h2>
      <div className="grid grid-cols-2 gap-4">
        <TarjetaAhorro icono={Leaf} titulo={`Consumo vs ${añoAnterior}`} valor={kwh} decimales={0} unidad="kWh" nota={kwh >= 0 ? "menos consumo" : "más consumo"} />
        <TarjetaAhorro icono={DollarSign} titulo={`Ahorro en € vs ${añoAnterior}`} valor={eur} decimales={2} unidad="€" nota={eur >= 0 ? "gastado menos" : "gastado más"} />
      </div>
    </div>
  );
}
