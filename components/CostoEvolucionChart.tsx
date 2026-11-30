"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";
import { MESES, fmtNum, porMes } from "@/lib/data";
import ChartCard, { type PropsGraficoMensual } from "@/components/chart/ChartCard";
import Leyenda from "@/components/chart/Leyenda";
import { TooltipCaja, FilaTooltip, SeccionTooltip, valorSerie, type PropsTooltip } from "@/components/chart/Tooltip";
import { COLOR, REJILLA, EJE_X, EJE_Y, LEYENDA, ANIMACION, SERIE_PREVIA, CURSOR_LINEA } from "@/components/chart/tema";

const SERIES = [
  { clave: "Coste HC", color: COLOR.hc, ancho: 2.5, punto: 4 },
  { clave: "Coste HP", color: COLOR.hp, ancho: 2.5, punto: 4 },
  { clave: "Total", color: COLOR.total, ancho: 2, punto: 3, discontinua: true },
];

const euros = (v: number) => `${v.toFixed(3)} €`;

function Detalle({ active, payload, label, prevYear }: PropsTooltip & { prevYear?: number }) {
  if (!active || !payload?.length) return null;
  const previo = valorSerie(payload, "Total_prev");
  return (
    <TooltipCaja titulo={label}>
      {SERIES.map(s => {
        const v = valorSerie(payload, s.clave);
        return v === null ? null : <FilaTooltip key={s.clave} nombre={s.clave} valor={euros(v)} color={s.color} />;
      })}
      {previo !== null && (
        <SeccionTooltip titulo={prevYear}>
          <FilaTooltip nombre="Total" valor={euros(previo)} tenue />
        </SeccionTooltip>
      )}
    </TooltipCaja>
  );
}

export default function CostoEvolucionChart({ data, title = "Evolución del coste (€)", highlightMonth, prevData, prevYear }: PropsGraficoMensual) {
  const previo = porMes(prevData ?? []);
  const hayPrevio = previo.size > 0;
  const filas = data.map(d => {
    const p = previo.get(d.mes);
    return {
      mes: MESES[d.mes - 1],
      "Coste HC": fmtNum(d.costoHC, 3),
      "Coste HP": fmtNum(d.costoHP, 3),
      "Total": fmtNum(d.costoTotal, 3),
      "Total_prev": p ? fmtNum(p.costoTotal, 3) : null,
    };
  });

  return (
    <ChartCard
      titulo={title}
      subtitulo="Líneas de coste HC (azul), HP (rojo) y total (violeta)"
      extra={hayPrevio && <Leyenda items={[{ texto: String(prevYear), color: COLOR.previoSuave, forma: "discontinua" }]} />}
      tabla={{
        columnas: [{ titulo: "Mes" }, { titulo: "Coste HC (€)", clase: "text-cyan-600" }, { titulo: "Coste HP (€)", clase: "text-red-600" }, { titulo: "Total (€)", clase: "text-violet-600" }],
        filas: filas.map(f => [f.mes, f["Coste HC"].toFixed(3), f["Coste HP"].toFixed(3), f.Total.toFixed(3)]),
      }}
    >
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={filas}>
          <CartesianGrid {...REJILLA} />
          <XAxis {...EJE_X} />
          <YAxis {...EJE_Y} unit=" €" width={52} />
          <Tooltip content={<Detalle prevYear={prevYear} />} cursor={CURSOR_LINEA} />
          {highlightMonth !== undefined && (
            <ReferenceLine x={MESES[highlightMonth - 1]} stroke={COLOR.resaltado} strokeWidth={2} strokeDasharray="5 3" />
          )}
          <Legend {...LEYENDA} />
          {hayPrevio && <Line type="monotone" dataKey="Total_prev" name={`Total ${prevYear}`} stroke={COLOR.previoSuave} {...SERIE_PREVIA} {...ANIMACION} />}
          {SERIES.map(s => (
            <Line key={s.clave} type="monotone" dataKey={s.clave} stroke={s.color} strokeWidth={s.ancho}
              strokeDasharray={s.discontinua ? "6 3" : undefined}
              dot={{ r: s.punto, fill: s.color, strokeWidth: 0 }} activeDot={{ r: s.punto + 2, fill: s.color }} {...ANIMACION} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
