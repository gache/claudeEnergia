"use client";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { COLOR } from "@/components/chart/tema";

interface Props {
  hcPct: number;
  hpPct: number;
  hcKwh: number;
  hpKwh: number;
  total: number;
  unit?: string;
  decimals?: number;
  totalDecimals?: number;
  showUnitInline?: boolean;
}

/** Estilo de cada lado. Clases literales para Tailwind. */
const LADOS = [
  { banda: "HC", color: COLOR.hc, etiqueta: "text-hc-600", cifra: "text-hc-700", cantidad: "text-hc-500" },
  { banda: "HP", color: COLOR.hp, etiqueta: "text-hp-600", cifra: "text-hp-700", cantidad: "text-hp-500" },
] as const;

/** Cuanto más larga la cifra central, más pequeña la letra para que quepa en el hueco. */
function tamañoCentral(texto: string) {
  const n = texto.length;
  return n <= 4 ? "text-3xl" : n <= 6 ? "text-2xl" : n <= 8 ? "text-xl" : "text-base";
}

function Lado({ lado, pct, cantidad, unit, decimals }: {
  lado: (typeof LADOS)[number]; pct: number; cantidad: number; unit: string; decimals: number;
}) {
  return (
    <div className="flex-1 min-w-0 text-center space-y-1">
      <div className="w-3 h-3 rounded-full mx-auto mb-2" style={{ backgroundColor: lado.color }} />
      <p className={`text-[10px] font-bold uppercase tracking-wider ${lado.etiqueta}`}>{lado.banda}</p>
      <p className={`text-2xl sm:text-4xl font-black tabular-nums leading-none ${lado.cifra}`}>{pct.toFixed(1)}<span className="text-base sm:text-xl">%</span></p>
      <p className={`text-xs font-mono ${lado.cantidad}`}>{cantidad.toFixed(decimals)} {unit}</p>
    </div>
  );
}

/** Reparto HC/HP: porcentaje y cantidad a cada lado, anillo con el total en el centro. */
export default function DonutHCHP({
  hcPct, hpPct, hcKwh, hpKwh, total,
  unit = "kWh", decimals = 0, totalDecimals, showUnitInline = false,
}: Props) {
  const totalTexto = total.toFixed(totalDecimals ?? decimals);
  const valores = [{ pct: hcPct, cantidad: hcKwh }, { pct: hpPct, cantidad: hpKwh }];
  const data = LADOS.map((l, i) => ({ name: l.banda, value: parseFloat(valores[i].pct.toFixed(1)) }));

  return (
    <div className="flex items-center gap-2 sm:gap-4">
      <Lado lado={LADOS[0]} {...valores[0]} unit={unit} decimals={decimals} />

      <div className="flex-shrink-0 w-[140px] sm:w-[180px]">
        <div className="relative" style={{ height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={62} outerRadius={90}
                dataKey="value" startAngle={90} endAngle={-270} strokeWidth={0}
                animationDuration={800} animationEasing="ease-out">
                {LADOS.map(l => <Cell key={l.banda} fill={l.color} />)}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v.toFixed(1)}%`]}
                contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 16px rgba(0,0,0,.10)", fontSize: 12, padding: "8px 12px" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-2">
            <span className={`font-black text-slate-900 tabular-nums leading-none ${tamañoCentral(totalTexto)}`}>
              {totalTexto}{showUnitInline ? unit : ""}
            </span>
            <span className="text-xs text-slate-400 font-medium mt-0.5">{showUnitInline ? "total" : `${unit} total`}</span>
          </div>
        </div>
      </div>

      <Lado lado={LADOS[1]} {...valores[1]} unit={unit} decimals={decimals} />
    </div>
  );
}
