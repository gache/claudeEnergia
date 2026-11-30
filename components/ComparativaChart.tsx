"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { MESES, fmtNum } from "@/lib/data";
import { variacion } from "@/lib/proyeccion";
import { formatearVariacion, type FilaComparativa } from "@/lib/comparativa";
import ChartCard, { type Celda } from "@/components/chart/ChartCard";
import Leyenda from "@/components/chart/Leyenda";
import { TooltipCaja, FilaTooltip, SeccionTooltip, valorSerie, type PropsTooltip } from "@/components/chart/Tooltip";
import { COLOR, REJILLA, EJE_X, EJE_Y, ANIMACION, CURSOR_BARRA } from "@/components/chart/tema";

type Modo = "consumo" | "costo";
type Props = {
  data: Pick<FilaComparativa, "mes" | "total1" | "total2" | "costo1" | "costo2">[];
  mode: Modo;
  title?: string;
  year1?: number;
  year2?: number;
};

const CONFIG: Record<Modo, { unidad: string; decimales: number; titulo: string }> = {
  consumo: { unidad: " kWh", decimales: 1, titulo: "Comparativa consumo total (kWh)" },
  costo:   { unidad: " €",   decimales: 3, titulo: "Comparativa coste total (€)" },
};

const claseVariacion = (v: number) => (v < 0 ? "text-savings-600" : "text-red-500");

function celdaVariacion(base: number, comp: number): Celda {
  const v = variacion(comp, base);
  return v === null ? { texto: "—", clase: "font-semibold text-slate-400" } : { texto: formatearVariacion(v), clase: `font-semibold ${claseVariacion(v)}` };
}

type Serie = { clave: string; color: string };

function Detalle({ active, payload, label, series, decimales, unidad }: PropsTooltip & {
  series: Serie[]; decimales: number; unidad: string;
}) {
  if (!active || !payload?.length) return null;
  const [v1, v2] = series.map(s => valorSerie(payload, s.clave));
  const v = v1 !== null && v2 !== null ? variacion(v2, v1) : null;
  return (
    <TooltipCaja titulo={label}>
      {series.map(s => {
        const x = valorSerie(payload, s.clave);
        return x === null ? null : <FilaTooltip key={s.clave} nombre={s.clave} valor={`${x.toFixed(decimales)}${unidad}`} color={s.color} />;
      })}
      {v !== null && (
        <SeccionTooltip titulo="Variación">
          <p className={`text-xs font-bold tabular-nums ${claseVariacion(v)}`}>{formatearVariacion(v)}</p>
        </SeccionTooltip>
      )}
    </TooltipCaja>
  );
}

export default function ComparativaChart({ data, mode, title, year1 = 2025, year2 = 2026 }: Props) {
  const { unidad, decimales, titulo } = CONFIG[mode];
  const [a1, a2] = [String(year1), String(year2)];
  const valor = (d: Props["data"][number], año: 1 | 2) =>
    mode === "consumo" ? d[`total${año}`] : fmtNum(d[`costo${año}`], 3);

  const filas = data.map(d => ({ mes: MESES[d.mes - 1], [a1]: valor(d, 1), [a2]: valor(d, 2) }));
  const series = [{ clave: a1, color: COLOR.previo }, { clave: a2, color: COLOR.hc }];

  return (
    <ChartCard
      titulo={title ?? titulo}
      subtitulo={<Leyenda items={[{ texto: `${year1} (base)`, color: COLOR.previo }, { texto: `${year2} (actual)`, color: COLOR.hc }]} />}
      anchoMinimo="min-w-[500px]"
      tabla={{
        columnas: [{ titulo: "Mes" }, { titulo: `${year1}${unidad}` }, { titulo: `${year2}${unidad}`, clase: "text-brand-600" }, { titulo: "Variación" }],
        filas: data.map((d, i) => [
          filas[i].mes,
          { texto: valor(d, 1).toFixed(decimales), clase: "text-slate-500" },
          { texto: valor(d, 2).toFixed(decimales), clase: "text-brand-700" },
          celdaVariacion(valor(d, 1), valor(d, 2)),
        ]),
      }}
    >
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={filas} maxBarSize={18} barGap={3}>
          <CartesianGrid {...REJILLA} />
          <XAxis {...EJE_X} />
          <YAxis {...EJE_Y} unit={unidad} width={52} />
          <Tooltip content={<Detalle series={series} decimales={decimales} unidad={unidad} />} cursor={CURSOR_BARRA} />
          {series.map(s => <Bar key={s.clave} dataKey={s.clave} fill={s.color} radius={[4, 4, 0, 0]} {...ANIMACION} />)}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
