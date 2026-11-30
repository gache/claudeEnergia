"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";
import { MESES, porMes } from "@/lib/data";
import ChartCard, { type PropsGraficoMensual } from "@/components/chart/ChartCard";
import Leyenda from "@/components/chart/Leyenda";
import { TooltipCaja, FilaTooltip, SeccionTooltip, valorSerie, type PropsTooltip } from "@/components/chart/Tooltip";
import { COLOR, REJILLA, EJE_X, EJE_Y, LEYENDA, ANIMACION, SERIE_PREVIA } from "@/components/chart/tema";

const kwh = (v: number) => `${v.toFixed(3)} kWh`;

function Punto({ cx, cy, stroke }: { cx?: number; cy?: number; stroke?: string }) {
  return (
    <circle cx={cx} cy={cy} r={4} fill="#fff" stroke={stroke} strokeWidth={2.5}
      style={{ filter: `drop-shadow(0 1px 4px ${stroke}55)` }} />
  );
}

function Detalle({ active, payload, label, prevYear }: PropsTooltip & { prevYear?: number }) {
  if (!active || !payload?.length) return null;
  const hc = valorSerie(payload, "HC") ?? 0;
  const hp = valorSerie(payload, "HP") ?? 0;
  const previos = (["HC", "HP"] as const)
    .map(b => [b, valorSerie(payload, `${b}_prev`)] as const)
    .filter(([, v]) => v !== null);
  return (
    <TooltipCaja titulo={label}>
      <FilaTooltip nombre="HC" valor={kwh(hc)} color={COLOR.hc} />
      <FilaTooltip nombre="HP" valor={kwh(hp)} color={COLOR.hp} />
      <FilaTooltip nombre="Total" valor={kwh(hc + hp)} color={COLOR.total} />
      {previos.length > 0 && (
        <SeccionTooltip titulo={prevYear}>
          {previos.map(([b, v]) => <FilaTooltip key={b} nombre={b} valor={kwh(v!)} tenue />)}
        </SeccionTooltip>
      )}
    </TooltipCaja>
  );
}

const SERIES = [
  { clave: "HC", nombre: "HC (Heures Creuses)", color: COLOR.hc, opacidad: 0.18, ancho: 2.5 },
  { clave: "HP", nombre: "HP (Heures Pleines)", color: COLOR.hp, opacidad: 0.18, ancho: 2.5 },
  { clave: "Total", nombre: "Total", color: COLOR.total, opacidad: 0.12, ancho: 2, discontinua: true },
];

export default function ConsumoHCHPChart({ data, title = "Consumo HC / HP (kWh)", highlightMonth, prevData, prevYear }: PropsGraficoMensual) {
  const previo = porMes(prevData ?? []);
  const hayPrevio = previo.size > 0;
  const filas = data.map(d => ({
    mes: MESES[d.mes - 1],
    HC: d.hc,
    HP: d.hp,
    Total: d.total,
    HC_prev: previo.get(d.mes)?.hc ?? null,
    HP_prev: previo.get(d.mes)?.hp ?? null,
  }));

  return (
    <ChartCard
      titulo={title}
      subtitulo="Evolución mensual HC (fuera punta) y HP (punta)"
      extra={hayPrevio && <Leyenda items={[{ texto: String(prevYear), color: COLOR.previo, forma: "linea" }]} />}
      tabla={{
        columnas: [{ titulo: "Mes" }, { titulo: "HC (kWh)", clase: "text-hc-600" }, { titulo: "HP (kWh)", clase: "text-red-600" }, { titulo: "Total (kWh)", clase: "text-violet-600" }],
        filas: filas.map(f => [f.mes, f.HC.toFixed(3), f.HP.toFixed(3), f.Total.toFixed(3)]),
      }}
    >
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={filas} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            {SERIES.map(s => (
              <linearGradient key={s.clave} id={`grad${s.clave}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={s.color} stopOpacity={s.opacidad} />
                <stop offset="95%" stopColor={s.color} stopOpacity={0.01} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid {...REJILLA} />
          <XAxis {...EJE_X} />
          <YAxis {...EJE_Y} width={40} />
          <Tooltip content={<Detalle prevYear={prevYear} />} cursor={{ stroke: COLOR.previoSuave, strokeWidth: 1, strokeDasharray: "4 4" }} />
          <Legend {...LEYENDA} />
          {highlightMonth !== undefined && (
            <ReferenceLine x={MESES[highlightMonth - 1]} stroke={COLOR.resaltado} strokeWidth={2} strokeDasharray="5 3"
              label={{ value: "◀", position: "insideTopRight", fontSize: 9, fill: COLOR.resaltado, dy: -2 }} />
          )}
          {hayPrevio && <Area type="monotone" dataKey="HC_prev" name={`HC ${prevYear}`} stroke={COLOR.previo} fill="none" {...SERIE_PREVIA} {...ANIMACION} />}
          {hayPrevio && <Area type="monotone" dataKey="HP_prev" name={`HP ${prevYear}`} stroke={COLOR.previoSuave} fill="none" {...SERIE_PREVIA} {...ANIMACION} />}
          {SERIES.map(s => (
            <Area key={s.clave} type="monotone" dataKey={s.clave} name={s.nombre}
              stroke={s.color} strokeWidth={s.ancho} strokeDasharray={s.discontinua ? "5 3" : undefined} fill={`url(#grad${s.clave})`}
              dot={<Punto />} activeDot={{ r: s.ancho === 2 ? 5 : 6, fill: s.color, stroke: "#fff", strokeWidth: 2 }} {...ANIMACION} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
